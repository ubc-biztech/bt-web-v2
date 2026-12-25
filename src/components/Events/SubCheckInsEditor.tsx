import { useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { EventFormSchema } from "./EventFormSchema";

export function SubCheckInsEditor() {
  const { control, formState, getValues } = useFormContext<EventFormSchema>();
  // Registrations store each item's own `id`, so keep it separate from the
  // render key that useFieldArray would otherwise write to `id`.
  const { fields, append, remove } = useFieldArray({
    control,
    name: "subCheckIns",
    keyName: "fieldKey",
  });
  const [confirmIndex, setConfirmIndex] = useState<number | null>(null);
  const savedIds = new Set(
    formState.defaultValues?.subCheckIns?.map((item) => item?.id),
  );

  return (
    <div className="space-y-3" data-event-field="subCheckIns">
      <p className="text-xs leading-5 text-bt-blue-100">
        Add things to check attendees into during the event, such as lunch or a
        workshop. Execs tick them off after scanning an attendee&apos;s QR code
        or NFC card.
      </p>
      {fields.map((item, index) => (
        <FormField
          key={item.fieldKey}
          control={control}
          name={`subCheckIns.${index}.label`}
          render={({ field }) => (
            <FormItem data-event-field={field.name}>
              <div className="flex items-center gap-2">
                <FormControl>
                  <Input
                    {...field}
                    aria-label={`Sub-check-in ${index + 1} name`}
                    placeholder="e.g. Lunch"
                  />
                </FormControl>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  aria-label={`Remove ${field.value || `sub-check-in ${index + 1}`}`}
                  onClick={() =>
                    savedIds.has(item.id)
                      ? setConfirmIndex(index)
                      : remove(index)
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
      <Button
        type="button"
        variant="outline"
        className="gap-1.5"
        disabled={fields.length >= 50}
        onClick={() => append({ id: crypto.randomUUID(), label: "" })}
      >
        <Plus className="h-4 w-4" />
        Add sub-check-in
      </Button>

      <AlertDialog
        open={confirmIndex !== null}
        onOpenChange={(open) => !open && setConfirmIndex(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove{" "}
              {(confirmIndex !== null &&
                getValues(`subCheckIns.${confirmIndex}.label`)) ||
                "this sub-check-in"}
              ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              After you save the event, execs can no longer see who was checked
              in to it. Adding it again starts everyone unchecked.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmIndex !== null && remove(confirmIndex)}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
