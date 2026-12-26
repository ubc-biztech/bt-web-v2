import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import type { ChatRequest } from "../chats";
import type { Partner } from "../data/partners";
import { useUpdateChatRequest } from "../queries/chats";
import { formatTime } from "../time";
import BluePrintButton from "./BluePrintButton";
import ReasonForm from "./ReasonForm";
import SheetContent from "./SheetContent";

export default function ChatFollowUp({
  partner,
  request,
}: {
  partner: Partner;
  request: ChatRequest;
}) {
  const updateRequest = useUpdateChatRequest();
  const firstName = partner.name.split(" ")[0];
  const chat = `${formatTime(request.slot)} chat with ${partner.name}`;

  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
        Did you meet {firstName}?
      </h3>
      <p className="text-xs leading-[1.45] text-bp-muted">
        Let us know so the chat counts. If it didn’t happen, you get your
        request back.
      </p>
      <BluePrintButton
        onClick={() => updateRequest(partner.id, { status: "met" })}
      >
        Yes, we met
      </BluePrintButton>
      <Dialog>
        <DialogTrigger asChild>
          <BluePrintButton variant="secondary">
            It didn’t happen
          </BluePrintButton>
        </DialogTrigger>
        <SheetContent>
          <ReasonForm
            title="What happened?"
            description={`So we can sort out your ${chat}.`}
            reasons={[
              `${firstName} didn’t show up`,
              "I couldn’t make it",
              "We moved it to another time",
            ]}
            hint="The chat won’t count for your stamp. You can request another."
            submitLabel="Send"
            onSubmit={() => {
              updateRequest(partner.id, { status: "missed" });
              toast({
                title: "Thanks for letting us know",
                description: "You get your request back.",
              });
            }}
          />
        </SheetContent>
      </Dialog>
      <Dialog>
        <DialogTrigger className="self-start text-xs font-semibold text-bp-muted">
          Report a problem
        </DialogTrigger>
        <SheetContent>
          <ReasonForm
            title="Report a problem"
            description={`About your ${chat}.`}
            reasons={[
              `${firstName} didn’t show up`,
              "We couldn’t find each other",
              "Something else",
            ]}
            hint="Only the BizTech team sees this."
            submitLabel="Send report"
            onSubmit={() =>
              toast({
                title: "Report sent",
                description: "The BizTech team will take a look.",
              })
            }
          />
        </SheetContent>
      </Dialog>
    </div>
  );
}
