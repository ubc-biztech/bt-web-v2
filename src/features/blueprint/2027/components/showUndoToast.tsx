import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/components/ui/use-toast";

export const showUndoToast = ({
  title,
  description,
  onUndo,
}: {
  title: string;
  description: string;
  onUndo: () => void;
}) =>
  toast({
    title,
    description,
    action: (
      <ToastAction
        altText="Undo"
        onClick={onUndo}
        className="border-0 px-0 text-xs font-semibold text-bp-accent hover:bg-transparent"
      >
        Undo
      </ToastAction>
    ),
  });
