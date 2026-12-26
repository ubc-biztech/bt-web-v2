import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import BluePrintLayout from "../BluePrintLayout";
import AvailabilityForm from "../components/AvailabilityForm";
import ChatRequests from "../components/ChatRequests";
import ChatSteps from "../components/ChatSteps";
import ConfirmedChats from "../components/ConfirmedChats";
import EditAvailabilityLink from "../components/EditAvailabilityLink";
import FindPartners from "../components/FindPartners";
import HowItWorks from "../components/HowItWorks";
import { MAX_CHAT_REQUESTS } from "../chats";
import UnderlineTabs from "../components/UnderlineTabs";
import {
  useChatAvailability,
  useChatRequests,
  usePartners,
  useSaveChatAvailability,
} from "../queries/chats";
import { useIsPartner } from "../queries/partner";
import { useNow } from "../queries/preview";
import { useProgram } from "../queries/sessions";
import BluePrintPartnerChats2027 from "./BluePrintPartnerChats2027";

function AttendeeChats() {
  const [tab, setTab] = useState(0);
  const { data: partners } = usePartners();
  const { data: availability } = useChatAvailability();
  const { data: requests } = useChatRequests();
  const { mutate: saveAvailability } = useSaveChatAvailability();
  const { data: now } = useNow();
  const program = useProgram();

  if (
    !partners ||
    availability === undefined ||
    !requests ||
    !program ||
    !now
  ) {
    return <BluePrintLayout title="Coffee chats" />;
  }

  if (!availability) {
    return (
      <BluePrintLayout
        narrow
        title="Coffee chats"
        description="15-min chats with partners & speakers on Sat, Jan 30"
      >
        <HowItWorks
          id="chats"
          title="How coffee chats work"
          steps={[
            {
              title: "Pick when you’re free",
              description: "Select your availability on Saturday, Jan 30.",
            },
            {
              title: `Request up to ${MAX_CHAT_REQUESTS} chats`,
              description: "15 minutes, 1:1, with partners and speakers.",
            },
            {
              title: "Meet in person",
              description: "Confirm you met to get your stamp.",
            },
          ]}
          note={{
            title: "First come, first served",
            description:
              "Popular partners fill up fast, so request early. If a time gets taken, just pick another.",
          }}
          action="Got it, set my availability"
        />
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

  const openRequests = requests.filter(({ status }) =>
    ["pending", "proposed", "declined"].includes(status),
  );
  const confirmedChats = requests.filter(
    ({ status }) => status === "confirmed" || status === "met",
  );
  const tabs = [
    "Find partners",
    `Requests (${openRequests.length})`,
    `Confirmed (${confirmedChats.length})`,
  ];

  return (
    <BluePrintLayout title="Coffee chats" action={<EditAvailabilityLink />}>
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
      ) : tab === 1 ? (
        <ChatRequests
          partners={partners}
          availability={availability}
          requests={requests}
        />
      ) : (
        <ConfirmedChats
          partners={partners}
          availability={availability}
          requests={requests}
          now={now}
          onFindPartner={() => setTab(0)}
        />
      )}
    </BluePrintLayout>
  );
}

export default function BluePrintChats2027() {
  const isPartner = useIsPartner();

  if (isPartner === undefined) return <BluePrintLayout title="Coffee chats" />;

  return isPartner ? <BluePrintPartnerChats2027 /> : <AttendeeChats />;
}
