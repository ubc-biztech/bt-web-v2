import { Check } from "lucide-react";
import {
  Toast,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";

export default function BluePrintToaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider duration={4000}>
      {toasts.map(({ id, title, description, action, ...props }) => (
        <Toast
          key={id}
          className="space-x-3 rounded-2xl border-bp-border bg-white p-3 pr-4 text-bp-ink data-[state=open]:sm:slide-in-from-top-full"
          {...props}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-bp-success text-white">
            <Check size={20} />
          </span>
          <div className="flex-1">
            <ToastTitle className="text-xs">{title}</ToastTitle>
            <ToastDescription className="text-xs leading-[1.45] text-bp-muted opacity-100">
              {description}
            </ToastDescription>
          </div>
          {action}
        </Toast>
      ))}
      <ToastViewport className="inset-x-0 mx-auto max-w-md px-5 py-3 sm:bottom-auto sm:top-0" />
    </ToastProvider>
  );
}
