import { useRouter } from "next/router";
import { toast } from "@/components/ui/use-toast";
import BluePrintLayout from "../BluePrintLayout";
import AvailabilityForm from "../components/AvailabilityForm";
import { BLUEPRINT_2027_PATH } from "../constants";
import {
  useChatAvailability,
  useChatRequests,
  useSaveChatAvailability,
  useSaveChatRequests,
} from "../queries/chats";
import { useProgram } from "../queries/sessions";

const chatsPath = `${BLUEPRINT_2027_PATH}/chats`;

export default function BluePrintAvailability2027() {
  const router = useRouter();
  const { data: availability } = useChatAvailability();
  const { data: requests } = useChatRequests();
  const { mutate: saveAvailability } = useSaveChatAvailability();
  const { mutate: saveRequests } = useSaveChatRequests();
  const program = useProgram();

  const saveChanges = (slots: string[]) => {
    saveAvailability(slots);
    saveRequests(
      (requests ?? []).filter(
        ({ slot, status }) => status !== "pending" || slots.includes(slot),
      ),
    );
    toast({
      title: "Availability updated",
      description: "Partners now see your new times.",
    });
    void router.push(chatsPath);
  };

  return (
    <BluePrintLayout
      title="Edit availability"
      description="Saturday, Jan 30"
      backLink={{ href: chatsPath, label: "Coffee chats" }}
    >
      <h2 className="mt-5 text-md font-semibold leading-tight tracking-[-0.02em]">
        Your Saturday times
      </h2>
      <p className="mt-1.5 text-xs leading-[1.45] text-bp-muted">
        Dashed times overlap sessions in your schedule. You can still pick them.
      </p>
      {availability !== undefined && requests && program && (
        <AvailabilityForm
          initialSlots={availability ?? []}
          program={program}
          submitLabel="Save changes"
          hint="Removing a time also withdraws any pending requests for it."
          onSave={saveChanges}
        />
      )}
    </BluePrintLayout>
  );
}
