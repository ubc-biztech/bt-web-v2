import BluePrintLayout from "../BluePrintLayout";
import EditAvailabilityLink from "../components/EditAvailabilityLink";
import PartnerChats from "../components/PartnerChats";
import { usePartnerAvailability, useStudentChats } from "../queries/partner";
import { useNow } from "../queries/preview";

export default function BluePrintPartnerChats2027() {
  const { data: chats } = useStudentChats();
  const { data: availability } = usePartnerAvailability();
  const { data: now } = useNow();

  return (
    <BluePrintLayout
      title="Coffee chats"
      description="15-minute chats at the coffee corner on Sat, Jan 30. Say yes to as many as you like."
      action={<EditAvailabilityLink />}
    >
      {chats && availability && now && (
        <PartnerChats chats={chats} availability={availability} now={now} />
      )}
    </BluePrintLayout>
  );
}
