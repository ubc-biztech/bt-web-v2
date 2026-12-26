import { Share2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import type { HomeChat } from "../queries/home";
import BluePrintButton from "./BluePrintButton";
import HeroCard from "./HeroCard";
import HomeSection from "./HomeSection";
import PersonIdentity from "./PersonIdentity";

export default function HomeRecap({
  peopleMet,
  highlights,
}: {
  peopleMet: HomeChat[];
  highlights: string[];
}) {
  const summary = ["3 days", ...highlights].join(", ");

  return (
    <>
      <HeroCard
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
      </HeroCard>
      {peopleMet.length > 0 && (
        <HomeSection title="People you met">
          <ul className="divide-y divide-bp-border">
            {peopleMet.map(({ id, name, subtitle }) => (
              <li key={id} className="py-3">
                <PersonIdentity name={name} subtitle={subtitle} />
              </li>
            ))}
          </ul>
        </HomeSection>
      )}
    </>
  );
}
