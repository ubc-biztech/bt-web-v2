import QRCode from "qrcode";
import { BOOTH_GOAL, type StampId, STAMPS } from "./stamps";
import { getStickerSrc, type Sticker } from "./stickers";

export const TICKET = { width: 360, height: 600, header: 128, footer: 60 };

const ASSETS = "/assets/2027/blueprint";
const PIXEL_RATIO = 3;
const INK = "#0c1322";
const MUTED = "#4e5873";

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

function drawText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  {
    size = 12,
    weight = 500,
    color = INK,
    align = "left",
    maxWidth = TICKET.width - 44,
  }: {
    size?: number;
    weight?: number;
    color?: string;
    align?: CanvasTextAlign;
    maxWidth?: number;
  } = {},
) {
  const family = getComputedStyle(context.canvas).fontFamily;
  context.fillStyle = color;
  context.textAlign = align;
  context.font = `${weight} ${size}px ${family}`;
  const scale = Math.min(1, maxWidth / context.measureText(text).width);
  context.font = `${weight} ${size * scale}px ${family}`;
  context.fillText(text, x, y);
}

async function createFace(
  container: HTMLElement,
  subtitle: string,
  footer: [string, string],
) {
  const canvas = document.createElement("canvas");
  canvas.width = TICKET.width * PIXEL_RATIO;
  canvas.height = TICKET.height * PIXEL_RATIO;
  canvas.hidden = true;
  container.append(canvas);

  const context = canvas.getContext("2d")!;
  context.scale(PIXEL_RATIO, PIXEL_RATIO);
  const [logo, galaxy] = await Promise.all([
    loadImage(`${ASSETS}/biztech-logo.svg`),
    loadImage(`${ASSETS}/galaxy.webp`),
    document.fonts.load('italic 24px "Source Serif 4"'),
    document.fonts.ready,
  ]);

  context.drawImage(galaxy, 0, -76, TICKET.width, TICKET.width * 1.25);
  context.drawImage(
    galaxy,
    0,
    TICKET.height - TICKET.width * 1.25,
    TICKET.width,
    TICKET.width * 1.25,
  );
  context.drawImage(logo, 22, 36, 84, 13);
  drawText(context, "BluePrint", 22, 88, {
    size: 21,
    weight: 600,
    color: "white",
  });
  const titleWidth = context.measureText("BluePrint ").width;
  context.font = 'italic 25px "Source Serif 4", serif';
  context.fillText("Tech Week", 22 + titleWidth, 88);
  drawText(context, subtitle, 22, 110, { color: "white" });

  const footerY = TICKET.height - TICKET.footer / 2 + 5;
  drawText(context, footer[0], 22, footerY, { size: 13, color: "white" });
  drawText(context, footer[1], TICKET.width - 22, footerY, {
    size: 13,
    color: "white",
    align: "right",
  });
  return { canvas, context };
}

function drawPaper(context: CanvasRenderingContext2D) {
  context.fillStyle = "white";
  context.fillRect(
    0,
    TICKET.header,
    TICKET.width,
    TICKET.height - TICKET.header - TICKET.footer,
  );
}

export async function drawPassFace(
  container: HTMLElement,
  { name, code, type }: { name: string; code: string; type: string },
) {
  const [{ canvas, context }, qrCode] = await Promise.all([
    createFace(container, "January 28–30, 2027", [
      "ACTIVE PASS",
      type.toUpperCase(),
    ]),
    QRCode.toCanvas(code, { width: 672, margin: 1, color: { dark: INK } }),
  ]);
  const center = TICKET.width / 2;

  drawPaper(context);
  drawText(context, `${type.toUpperCase()} PASS`, center, 168, {
    align: "center",
  });
  drawText(context, name, center, 206, {
    size: 32,
    weight: 600,
    align: "center",
  });
  context.drawImage(qrCode, center - 128, 226, 256, 256);
  drawText(context, code, center, 510, {
    size: 14,
    weight: 600,
    color: MUTED,
    align: "center",
  });
  return canvas;
}

export async function drawStampsFace(
  container: HTMLElement,
  {
    name,
    collected,
    boothCount,
    stickers = [],
  }: {
    name: string;
    collected: StampId[];
    boothCount: number;
    stickers?: Sticker[];
  },
) {
  const [{ canvas, context }, path, ...stamps] = await Promise.all([
    createFace(container, `Stamp card for ${name}`, [
      "STAMPS",
      `${collected.length}/${STAMPS.length}`,
    ]),
    loadImage(`${ASSETS}/stamps/path.svg`),
    ...STAMPS.map(({ id }) => loadImage(`${ASSETS}/stamps/${id}.svg`)),
  ]);

  drawPaper(context);
  context.translate(24, 172);
  context.drawImage(path, 0, 0, 312, 314);
  STAMPS.forEach(({ id, label, x, y, size, rotate }, index) => {
    const done = collected.includes(id);
    context.save();
    context.globalAlpha = done ? 1 : 0.5;
    context.translate(x + 50, y + size / 2);
    context.rotate(done ? (rotate * Math.PI) / 180 : 0);
    context.drawImage(stamps[index], -size / 2, -size / 2, size, size);
    context.restore();
    drawText(context, label, x + 50, y + size + 14, {
      weight: done ? 600 : 500,
      color: done ? INK : MUTED,
      align: "center",
      maxWidth: 96,
    });
    if (id === "booths" && !done) {
      drawText(
        context,
        `${boothCount} of ${BOOTH_GOAL}`,
        x + 50,
        y + size + 29,
        {
          color: "#1447e6",
          align: "center",
        },
      );
    }
  });
  context.translate(-24, -172);

  const stickerImages = await Promise.all(
    stickers.map(({ type }) => loadImage(getStickerSrc(type))),
  );
  stickers.forEach(({ x, y, size, rotate }, index) => {
    context.save();
    context.translate(x * TICKET.width, y * TICKET.height);
    context.rotate((rotate * Math.PI) / 180);
    context.drawImage(stickerImages[index], -size / 2, -size / 2, size, size);
    context.restore();
  });
  return canvas;
}

export async function drawPlainFace(container: HTMLElement) {
  const { canvas } = await createFace(container, "January 28–30, 2027", [
    "UBC BIZTECH",
    "2027",
  ]);
  return canvas;
}
