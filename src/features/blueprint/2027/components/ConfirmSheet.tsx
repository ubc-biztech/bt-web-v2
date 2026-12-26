import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import BluePrintButton from "./BluePrintButton";
import SheetContent from "./SheetContent";

export default function ConfirmSheet({
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
}) {
  return (
    <SheetContent>
      <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
        {title}
      </DialogTitle>
      <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
        {description}
      </DialogDescription>
      <DialogClose asChild>
        <BluePrintButton onClick={onConfirm}>{confirmLabel}</BluePrintButton>
      </DialogClose>
      <DialogClose asChild>
        <BluePrintButton variant="secondary">{cancelLabel}</BluePrintButton>
      </DialogClose>
    </SheetContent>
  );
}
