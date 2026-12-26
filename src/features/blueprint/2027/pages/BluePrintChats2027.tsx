import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import BluePrintLayout from "../BluePrintLayout";
import AvailabilityForm from "../components/AvailabilityForm";
import ChatRequests from "../components/ChatRequests";
import ChatSteps from "../components/ChatSteps";
import FindPartners from "../components/FindPartners";
import UnderlineTabs from "../components/UnderlineTabs";
import { BLUEPRINT_2027_PATH } from "../constants";
import {
  useChatAvailability,
  useChatRequests,
  usePartners,
  useSaveChatAvailability,
} from "../queries/chats";
import { useProgram } from "../queries/sessions";

export default function BluePrintChats2027() {
  const [tab, setTab] = useState(0);
  const { data: partners } = usePartners();
  const { data: availability } = useChatAvailability();
  const { data: requests } = useChatRequests();
  const { mutate: saveAvailability } = useSaveChatAvailability();
  const program = useProgram();

  if (!partners || availability === undefined || !requests || !program) {
    return <BluePrintLayout title="Coffee chats" />;
  }

  if (!availability) {
    return (
      <BluePrintLayout
        title="Coffee chats"
        description="15-min chats with partners & speakers on Sat, Jan 30"
      >
        <ChatSteps />
        <h2 className="mt-5 text-md font-semibold leading-tight tracking-[-0.02em]">
          When are you free on Saturday?
        </h2>
        <p className="mt-1.5 text-xs leading-[1.45] text-bp-muted">
          Dashed times overlap sessions in your schedule. You can still pick
          them.
        </p>
        <AvailabilityForm
          initialSlots={[]}
          program={program}
          submitLabel={
            <>
              Save &amp; find partners
              <ArrowUpRight size={16} />
            </>
          }
          hint="You can change these later."
          onSave={(slots) => {
            saveAvailability(slots);
            window.scrollTo(0, 0);
          }}
        />
      </BluePrintLayout>
    );
  }

  const tabs = ["Find partners", `Requests (${requests.length})`];

  return (
    <BluePrintLayout
      title="Coffee chats"
      action={
        <Link
          href={`${BLUEPRINT_2027_PATH}/chats/availability`}
          className="flex items-center gap-1.5 text-xs font-semibold leading-[1.35] tracking-[-0.01em] text-bp-accent"
        >
          <Clock size={16} />
          Edit availability
        </Link>
      }
    >
      <UnderlineTabs
        label="Coffee chats"
        options={tabs}
        value={tabs[tab]}
        onChange={(option) => setTab(tabs.indexOf(option))}
        className="mt-5 border-b border-bp-border"
      />
      {tab === 0 ? (
        <FindPartners
          partners={partners}
          availability={availability}
          requests={requests}
        />
      ) : (
        <ChatRequests partners={partners} requests={requests} />
      )}
    </BluePrintLayout>
  );
}
