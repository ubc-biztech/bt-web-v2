import { useEffect, useState } from "react";
import { QrReader } from "react-qr-reader";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import BluePrintLayout from "../BluePrintLayout";
import { BLUEPRINT_2027_PATH, SURFACE } from "../constants";
import { booths } from "../data/stamps";
import { useBoothVisits, useSaveBoothVisits } from "../queries/stamps";
import { BOOTH_GOAL } from "../stamps";

export default function BluePrintScanBooth2027() {
  const [code, setCode] = useState("");
  const [cameraBlocked, setCameraBlocked] = useState(false);
  const { data: visits } = useBoothVisits();
  const { mutate: saveVisits } = useSaveBoothVisits();

  useEffect(() => {
    if (!code || !visits || visits.includes(code)) return;
    if (!booths[code]) {
      toast({
        title: "That’s not a booth code",
        description: "Look for the QR code on the booth’s sign.",
      });
      return;
    }
    saveVisits([...visits, code]);
    toast({
      title: `${booths[code]} visited`,
      description: "It counts toward your booths stamp.",
    });
  }, [code, visits, saveVisits]);

  const boothsLeft = BOOTH_GOAL - (visits?.length ?? 0);

  return (
    <BluePrintLayout
      narrow
      title="Scan a booth code"
      description="Point your camera at the QR code on the booth’s sign."
      backLink={{
        href: `${BLUEPRINT_2027_PATH}/pass?side=stamps`,
        label: "My pass",
      }}
    >
      <div className="relative mt-5 aspect-square overflow-hidden rounded-3xl bg-bp-ink">
        {cameraBlocked ? (
          <p className="flex h-full items-center justify-center px-10 text-center text-xs text-white">
            We can’t reach your camera. Allow camera access in your browser and
            reload.
          </p>
        ) : (
          <>
            <QrReader
              constraints={{ facingMode: "environment" }}
              scanDelay={500}
              onResult={(result, error) => {
                if (result) setCode(result.getText());
                if (error instanceof DOMException) setCameraBlocked(true);
              }}
              videoStyle={{ objectFit: "cover" }}
            />
            <div className="absolute inset-[22%] rounded-3xl border-[3px] border-white" />
            <p className="absolute inset-x-0 bottom-[10%] text-center text-xs font-medium text-white">
              Hold steady, it scans on its own
            </p>
          </>
        )}
      </div>
      {visits && (
        <section
          className={cn(
            "mt-4 flex flex-col gap-2 rounded-2xl p-4 text-xs text-bp-muted",
            SURFACE,
          )}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-bp-ink">
              {visits.length} of {BOOTH_GOAL} booths
            </h2>
            <div aria-hidden className="flex gap-1.5">
              {Array.from({ length: BOOTH_GOAL }, (_, index) => (
                <span
                  key={index}
                  className={cn(
                    "size-3 rounded-full",
                    index < visits.length ? "bg-bp-accent" : "bg-bp-sunken",
                  )}
                />
              ))}
            </div>
          </div>
          {visits.length > 0 && (
            <p className="text-xs">
              Visited: {visits.map((visit) => booths[visit]).join(", ")}
            </p>
          )}
          <p className="text-xs">
            {boothsLeft > 0
              ? `${boothsLeft} more for your booths stamp.`
              : "Booths stamp collected!"}
          </p>
        </section>
      )}
    </BluePrintLayout>
  );
}
