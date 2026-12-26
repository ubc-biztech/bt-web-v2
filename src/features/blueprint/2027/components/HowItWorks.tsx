import Image from "next/image";
import { Info } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useGuideSeen, useSaveGuideSeen } from "../queries/onboarding";
import BluePrintButton from "./BluePrintButton";
import SheetContent from "./SheetContent";

export default function HowItWorks({
  id,
  title,
  steps,
  note,
  action,
}: {
  id: "tours" | "chats";
  title: string;
  steps: { title: string; description: string }[];
  note: { title: string; description: string };
  action: string;
}) {
  const { data: seen } = useGuideSeen(id);
  const { mutate: saveSeen } = useSaveGuideSeen(id);

  return (
    <Dialog open={seen === false} onOpenChange={() => saveSeen(true)}>
      <SheetContent>
        <Image
          src={`/assets/2027/blueprint/guides/${id}.png`}
          alt=""
          width={154}
          height={130}
          className="mx-auto h-[130px] w-auto shrink-0"
        />
        <DialogTitle className="text-xl font-semibold leading-[1.1] tracking-[-0.03em]">
          {title}
        </DialogTitle>
        <ol className="flex flex-col gap-3.5">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-bp-accent-soft text-xs font-semibold text-bp-accent">
                {index + 1}
              </span>
              <div>
                <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
                  {step.title}
                </h3>
                <p className="text-xs leading-[1.45] text-bp-muted">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex gap-2.5 rounded-[14px] bg-bp-accent-wash p-3.5">
          <Info size={18} className="shrink-0 text-bp-accent" />
          <div>
            <h3 className="text-xs font-semibold">{note.title}</h3>
            <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
              {note.description}
            </DialogDescription>
          </div>
        </div>
        <DialogClose asChild>
          <BluePrintButton>{action}</BluePrintButton>
        </DialogClose>
      </SheetContent>
    </Dialog>
  );
}
