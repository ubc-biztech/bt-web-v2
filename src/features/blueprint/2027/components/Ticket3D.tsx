import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { StampId } from "../stamps";
import type { Sticker } from "../stickers";

export default function Ticket3D({
  name,
  code,
  type,
  collected,
  boothCount,
  stickers,
  showStamps,
  onFlip,
  children,
}: {
  name: string;
  code: string;
  type: "Attendee" | "Partner";
  collected?: StampId[];
  boothCount: number;
  stickers?: Sticker[];
  showStamps: boolean;
  onFlip: (showStamps: boolean) => void;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const ticketRef = useRef<{ showBack: (back: boolean) => void }>();
  const showStampsRef = useRef(showStamps);
  const [ready, setReady] = useState(false);
  const stamps = collected?.join();

  useEffect(() => {
    const container = containerRef.current;
    if (
      !container ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let cancelled = false;
    let dispose: (() => void) | undefined;

    const start = async () => {
      const [{ createTicket }, faces] = await Promise.all([
        import("../ticket-engine"),
        import("../ticket-faces"),
      ]);
      const canvases = await Promise.all([
        faces.drawPassFace(container, { name, code, type }),
        stamps === undefined
          ? faces.drawPlainFace(container)
          : faces.drawStampsFace(container, {
              name,
              collected: stamps.split(",").filter(Boolean) as StampId[],
              boothCount,
              stickers,
            }),
      ]);
      if (cancelled) return;
      const ticket = createTicket(container, canvases, onFlip);
      ticket.showBack(showStampsRef.current);
      ticketRef.current = ticket;
      dispose = ticket.dispose;
      setReady(true);
    };
    start().catch(() => setReady(false));

    return () => {
      cancelled = true;
      dispose?.();
      container.replaceChildren();
    };
  }, [name, code, type, stamps, boothCount, stickers, onFlip]);

  useEffect(() => {
    showStampsRef.current = showStamps;
    ticketRef.current?.showBack(showStamps);
  }, [showStamps]);

  return (
    <div className="relative select-none">
      <div className={ready ? "sr-only" : undefined}>{children}</div>
      <div
        ref={containerRef}
        aria-hidden
        className={cn(
          "relative -mx-5 h-[620px] cursor-grab touch-pan-y bg-[radial-gradient(closest-side,rgba(20,71,230,0.3),transparent)] active:cursor-grabbing",
          !ready && "hidden",
        )}
      />
    </div>
  );
}
