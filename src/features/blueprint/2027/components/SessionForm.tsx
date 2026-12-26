import { useForm } from "react-hook-form";
import { DialogClose, DialogTitle } from "@/components/ui/dialog";
import type { Session } from "../data/sessions";
import { DAYS } from "../schedule";
import BluePrintButton from "./BluePrintButton";
import ProfileField, { fieldClassName } from "./ProfileField";

export default function SessionForm({
  session,
  onSave,
  onDelete,
}: {
  session?: Session;
  onSave: (session: Session) => void;
  onDelete: (session: Session) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: session?.title ?? "",
      type: session?.type ?? "optional",
      day: session?.startDate.slice(0, 10) ?? DAYS[0].date,
      start: session?.startDate.slice(11, 16) ?? "",
      end: session?.endDate.slice(11, 16) ?? "",
      location: session?.location ?? "",
      description: session?.description ?? "",
    },
  });

  const save = handleSubmit(({ day, start, end, ...values }) =>
    onSave({
      ...session,
      ...values,
      id: session?.id ?? `session-${Date.now()}`,
      startDate: `${day}T${start}:00-07:00`,
      endDate: `${day}T${end}:00-07:00`,
    }),
  );

  return (
    <form onSubmit={save} noValidate className="flex flex-1 flex-col gap-5">
      <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
        {session ? "Edit event" : "New event"}
      </DialogTitle>
      <ProfileField label="Title" required error={errors.title?.message}>
        <input
          {...register("title", {
            validate: (title) => Boolean(title.trim()) || "Enter a title",
          })}
          className={fieldClassName}
        />
      </ProfileField>
      <ProfileField label="Who it’s for">
        <select {...register("type")} className={fieldClassName}>
          <option value="core">Everyone</option>
          <option value="optional">Optional, people add it</option>
        </select>
      </ProfileField>
      <ProfileField label="Day">
        <select {...register("day")} className={fieldClassName}>
          {DAYS.map(({ date, label }) => (
            <option key={date} value={date}>
              {label}
            </option>
          ))}
        </select>
      </ProfileField>
      <div className="grid grid-cols-2 items-start gap-3">
        <ProfileField label="Starts" required error={errors.start?.message}>
          <input
            type="time"
            {...register("start", { required: "Enter a start time" })}
            className={fieldClassName}
          />
        </ProfileField>
        <ProfileField label="Ends" required error={errors.end?.message}>
          <input
            type="time"
            {...register("end", {
              required: "Enter an end time",
              validate: (end, { start }) =>
                end > start || "End after the start time",
            })}
            className={fieldClassName}
          />
        </ProfileField>
      </div>
      <ProfileField label="Location" required error={errors.location?.message}>
        <input
          {...register("location", {
            validate: (location) =>
              Boolean(location.trim()) || "Enter a location",
          })}
          className={fieldClassName}
        />
      </ProfileField>
      <ProfileField label="Description">
        <textarea
          {...register("description")}
          rows={4}
          className={fieldClassName}
        />
      </ProfileField>
      <div className="mt-auto flex items-center gap-2.5 pt-4">
        {session && (
          <button
            type="button"
            onClick={() => onDelete(session)}
            className="text-xs font-semibold text-bp-error"
          >
            Delete event
          </button>
        )}
        <DialogClose asChild>
          <BluePrintButton
            type="button"
            variant="secondary"
            className="ml-auto"
          >
            Cancel
          </BluePrintButton>
        </DialogClose>
        <BluePrintButton type="submit">
          {session ? "Save changes" : "Add event"}
        </BluePrintButton>
      </div>
    </form>
  );
}
