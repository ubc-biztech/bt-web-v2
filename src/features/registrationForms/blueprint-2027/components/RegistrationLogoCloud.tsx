import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "../RegistrationLayout.module.css";

const SOURCE = "/assets/2027/blueprint/registration-logo-cloud.svg";
const FILL = 0.78;

export function RegistrationLogoCloud() {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const pointerTarget = frame?.parentElement;
    if (!frame || !canvas || !pointerTarget) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let generation = 0;
    let dispose: (() => void) | undefined;

    function stop() {
      generation++;
      dispose?.();
      dispose = undefined;
    }

    const syncMotion = () => {
      stop();
      setReady(false);
      if (motion.matches) return;
      const pending = generation;

      void import("./logo-cloud-engine")
        .then(({ createLogoCloud }) => {
          if (pending !== generation) return;
          const memory =
            "deviceMemory" in navigator &&
            typeof navigator.deviceMemory === "number"
              ? navigator.deviceMemory
              : 8;
          const lowEnd =
            navigator.hardwareConcurrency <= 4 ||
            memory <= 4 ||
            window.matchMedia("(pointer: coarse)").matches;

          dispose = createLogoCloud(canvas, {
            src: SOURCE,
            frame,
            fill: FILL,
            pointerTarget,
            tileSize: lowEnd ? 8 : 6,
            maxPixelRatio: lowEnd ? 1.5 : 2,
            onReady: () => setReady(true),
          }).dispose;
        })
        .catch(() => {
          // Keep the static mark if the animation chunk cannot load.
        });
    };

    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      motion.removeEventListener("change", syncMotion);
      stop();
    };
  }, []);

  return (
    <div
      ref={frameRef}
      className={styles.welcomeMedia}
      data-cloud={ready ? "ready" : undefined}
      aria-hidden="true"
    >
      <Image
        src={SOURCE}
        alt=""
        width={440}
        height={428}
        priority
        unoptimized
        className={styles.welcomeImage}
      />
      <canvas ref={canvasRef} className={styles.welcomeCloud} />
    </div>
  );
}
