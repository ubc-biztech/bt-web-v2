import {
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { ChevronsRight } from "lucide-react";

const PAPER = "bg-white [mask-size:12px_100%]";

export default function TearTicket({
  name,
  onTear,
}: {
  name: string;
  onTear: () => void;
}) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const rotate = useMotionValue(0);
  const reducedMotion = useReducedMotion();

  const tear = async () => {
    const stub = scope.current.querySelector("button");
    if (!stub || stub.disabled) return;
    stub.disabled = true;
    if (!reducedMotion) {
      await animate(rotate, -16, { duration: 0.25, ease: "easeOut" });
      void animate(
        stub,
        { x: 70, y: 420, rotate: 38, opacity: 0 },
        { duration: 0.8, ease: "easeIn" },
      );
      await animate(
        "article",
        { y: [0, -26, 40], rotate: [0, -3, 0], scale: [1, 1.03, 1.08] },
        { duration: 0.9, ease: "easeInOut" },
      );
    }
    onTear();
  };

  return (
    <div
      ref={scope}
      className="z-10 mt-6 w-full max-w-[342px] select-none drop-shadow-[0_18px_40px_rgba(20,71,230,0.55)]"
    >
      <article
        className={`rounded-t-[20px] px-6 text-bp-ink pb-7 pt-6 [mask-image:radial-gradient(circle_at_50%_100%,transparent_3px,black_3.5px)] ${PAPER}`}
      >
        <p className="text-[12px] font-medium uppercase text-bp-accent">
          Admit one
        </p>
        <h1 className="mt-2 text-xl font-semibold leading-[1.1] tracking-[-0.03em]">
          BluePrint
          <em className="block font-source-serif text-[1.2em] font-normal">
            Tech Week
          </em>
        </h1>
        <p className="mt-3 text-sm font-semibold">{name}</p>
        <p className="mt-0.5 text-xs text-bp-muted">
          Jan 28–30, 2027 in Vancouver
        </p>
      </article>
      <motion.button
        type="button"
        onClick={tear}
        onPan={(_, { offset }) =>
          rotate.set(-Math.min(Math.max(offset.x, 0) / 14, 16))
        }
        onPanEnd={tear}
        style={{ rotate, originX: 1, originY: 0 }}
        className={`flex w-full cursor-grab touch-none items-center justify-center gap-2 rounded-b-[20px] py-5 text-sm font-semibold text-bp-accent [mask-image:radial-gradient(circle_at_50%_0%,transparent_3px,black_3.5px)] ${PAPER}`}
      >
        Tear to get started
        <ChevronsRight size={18} className="motion-safe:animate-pulse" />
      </motion.button>
    </div>
  );
}
