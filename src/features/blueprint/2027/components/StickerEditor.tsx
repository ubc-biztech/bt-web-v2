import { type PointerEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { RotateCw, Scaling, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { StampId } from "../stamps";
import {
  getStickerSrc,
  MAX_STICKERS,
  type Sticker,
  STICKER_SIZES,
  STICKER_TYPES,
} from "../stickers";
import { drawStampsFace, TICKET } from "../ticket-faces";
import BluePrintButton from "./BluePrintButton";
import SheetContent from "./SheetContent";

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

function StickerBoard({
  stickers,
  onChange,
  ...card
}: {
  name: string;
  collected: StampId[];
  boothCount: number;
  stickers: Sticker[];
  onChange: (stickers: Sticker[]) => void;
}) {
  const boardRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef(card);
  const [selectedId, setSelectedId] = useState<number>();
  const selected = stickers.find(({ id }) => id === selectedId);
  const full = stickers.length >= MAX_STICKERS;

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    let cancelled = false;
    void drawStampsFace(board, cardRef.current).then((canvas) => {
      canvas.hidden = cancelled;
      canvas.className = "size-full";
    });
    return () => {
      cancelled = true;
      board.replaceChildren();
    };
  }, []);

  const update = (id: number, changes: Partial<Sticker>) =>
    onChange(
      stickers.map((sticker) =>
        sticker.id === id ? { ...sticker, ...changes } : sticker,
      ),
    );

  const add = (type: Sticker["type"]) => {
    const id = Math.max(0, ...stickers.map((sticker) => sticker.id)) + 1;
    onChange([
      ...stickers,
      {
        id,
        type,
        x: 0.25 + ((id * 0.23) % 0.5),
        y: 0.35 + ((id * 0.17) % 0.4),
        size: STICKER_SIZES[1],
        rotate: ((id * 11) % 30) - 15,
      },
    ]);
    setSelectedId(id);
  };

  const drag = (event: PointerEvent, id: number) => {
    const board = boardRef.current;
    if (!board || !event.currentTarget.hasPointerCapture(event.pointerId)) {
      return;
    }
    const { left, top, width, height } = board.getBoundingClientRect();
    update(id, {
      x: clamp((event.clientX - left) / width),
      y: clamp((event.clientY - top) / height),
    });
  };

  return (
    <>
      <div
        className="relative mx-auto h-[min(50dvh,500px)] shrink-0 overflow-hidden rounded-2xl border border-bp-border"
        style={{ aspectRatio: `${TICKET.width} / ${TICKET.height}` }}
      >
        <div ref={boardRef} aria-hidden className="absolute inset-0" />
        {stickers.map(({ id, type, x, y, size, rotate }) => (
          <button
            key={id}
            type="button"
            aria-label={`${type} sticker`}
            aria-pressed={id === selectedId}
            onFocus={() => setSelectedId(id)}
            onPointerDown={(event) => {
              setSelectedId(id);
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => drag(event, id)}
            onKeyDown={({ key }) => {
              if (key === "ArrowLeft") update(id, { x: clamp(x - 0.02) });
              if (key === "ArrowRight") update(id, { x: clamp(x + 0.02) });
              if (key === "ArrowUp") update(id, { y: clamp(y - 0.02) });
              if (key === "ArrowDown") update(id, { y: clamp(y + 0.02) });
            }}
            style={{
              left: `${x * 100}%`,
              top: `${y * 100}%`,
              width: `${(size / TICKET.width) * 100}%`,
              transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
            }}
            className="absolute cursor-grab touch-none rounded-lg outline-dashed outline-2 outline-transparent active:cursor-grabbing aria-pressed:outline-bp-accent"
          >
            <Image
              src={getStickerSrc(type)}
              alt=""
              width={96}
              height={96}
              draggable={false}
              className="w-full"
            />
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <BluePrintButton
          variant="secondary"
          disabled={!selected}
          onClick={() =>
            selected && update(selected.id, { rotate: selected.rotate + 15 })
          }
        >
          <RotateCw size={16} />
          Turn
        </BluePrintButton>
        <BluePrintButton
          variant="secondary"
          disabled={!selected}
          onClick={() =>
            selected &&
            update(selected.id, {
              size: STICKER_SIZES[
                (STICKER_SIZES.indexOf(selected.size) + 1) %
                  STICKER_SIZES.length
              ],
            })
          }
        >
          <Scaling size={16} />
          Resize
        </BluePrintButton>
        <BluePrintButton
          variant="secondary"
          disabled={!selected}
          onClick={() =>
            onChange(stickers.filter(({ id }) => id !== selectedId))
          }
        >
          <Trash2 size={16} />
          Remove
        </BluePrintButton>
      </div>
      <ul aria-label="Stickers" className="grid grid-cols-8 gap-1">
        {STICKER_TYPES.map((type) => (
          <li key={type}>
            <button
              type="button"
              aria-label={`Add ${type} sticker`}
              disabled={full}
              onClick={() => add(type)}
              className="w-full transition-transform hover:scale-110 disabled:opacity-40"
            >
              <Image
                src={getStickerSrc(type)}
                alt=""
                width={96}
                height={96}
                className="w-full"
              />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function StickerEditor({
  stickers,
  onSave,
  onClose,
  ...card
}: {
  name: string;
  collected: StampId[];
  boothCount: number;
  stickers: Sticker[];
  onSave: (stickers: Sticker[]) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(stickers);

  return (
    <Dialog
      open
      onOpenChange={() => {
        onSave(draft);
        onClose();
      }}
    >
      <SheetContent>
        <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
          Decorate your pass
        </DialogTitle>
        <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
          Tap a sticker to add it, then drag it anywhere. Up to {MAX_STICKERS}.
        </DialogDescription>
        <StickerBoard {...card} stickers={draft} onChange={setDraft} />
        <DialogClose asChild>
          <BluePrintButton>Done</BluePrintButton>
        </DialogClose>
      </SheetContent>
    </Dialog>
  );
}
