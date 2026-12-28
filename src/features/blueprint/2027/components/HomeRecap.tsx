import { Share2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import BluePrintButton from "./BluePrintButton";
import HeroAction from "./HeroAction";

export default function HomeRecap({ highlights }: { highlights: string[] }) {
  const summary = ["3 days", ...highlights].join(", ");

  return (
    <HeroAction
      label="Jan 28 to 30, 2027"
      title="Your BluePrint, wrapped"
      description={`${summary}.`}
    >
      <BluePrintButton
        className="lg:self-start"
        onClick={async () => {
          await navigator.clipboard.writeText(
            `My BluePrint Tech Week 2027: ${summary}.`,
          );
          toast({
            title: "Recap copied",
            description: "Paste it anywhere to share it.",
          });
        }}
      >
        Copy your recap
        <Share2 size={16} />
      </BluePrintButton>
    </HeroAction>
  );
}
