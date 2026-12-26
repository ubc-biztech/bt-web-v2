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
import {
  useIsPartner,
  usePartnerAvailability,
  useSavePartnerAvailability,
  useStudentChats,
} from "../queries/partner";
import { useProgram } from "../queries/sessions";

const chatsPath = `${BLUEPRINT_2027_PATH}/chats`;

function AttendeeAvailability() {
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
    availability !== undefined &&
    requests &&
    program && (
      <AvailabilityForm
        initialSlots={availability ?? []}
        lockedSlots={requests
          .filter(({ status }) => status === "confirmed" || status === "met")
          .map(({ slot }) => slot)}
        program={program}
        submitLabel="Save changes"
        hint="Removing a time also withdraws any pending requests for it."
        onSave={saveChanges}
      />
    )
  );
}

function PartnerAvailability() {
  const router = useRouter();
  const { data: availability } = usePartnerAvailability();
  const { data: chats } = useStudentChats();
  const { mutate: saveAvailability } = useSavePartnerAvailability();
  const program = useProgram();

  return (
    availability &&
    chats &&
    program && (
      <AvailabilityForm
        initialSlots={availability}
        lockedSlots={chats
          .filter(({ status }) => status === "confirmed")
          .map(({ slot }) => slot)}
        program={program}
        submitLabel="Save changes"
        hint="Students can only request times you open."
        onSave={(slots) => {
          saveAvailability(slots);
          toast({
            title: "Availability updated",
            description: "Students now see your new times.",
          });
          void router.push(chatsPath);
        }}
      />
    )
  );
}

export default function BluePrintAvailability2027() {
  const isPartner = useIsPartner();

  return (
    <BluePrintLayout
      narrow
      title="Edit availability"
      description="Saturday, Jan 30"
      backLink={{ href: chatsPath, label: "Coffee chats" }}
    >
      <h2 className="mt-5 text-md font-semibold leading-tight tracking-[-0.02em]">
        Your Saturday times
      </h2>
      <p className="mt-1.5 text-xs leading-[1.45] text-bp-muted">
        Times with a booked chat are locked. Cancel the chat to remove them.
      </p>
      {isPartner !== undefined &&
        (isPartner ? <PartnerAvailability /> : <AttendeeAvailability />)}
    </BluePrintLayout>
  );
}
