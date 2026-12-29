import { RegistrationLogoCloud } from "@/features/registrationForms/blueprint-2027/components/RegistrationLogoCloud";
import BluePrintButton from "./BluePrintButton";
import Galaxy from "./Galaxy";
import TearTicket from "./TearTicket";

export default function OnboardingWelcome({
  ticketName,
  onStart,
  onSkip,
}: {
  ticketName?: string;
  onStart: () => void;
  onSkip: () => void;
}) {
  return (
    <section className="fixed inset-0 isolate z-50 flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center text-white">
      <Galaxy className="bg-center" />
      <button
        type="button"
        onClick={onSkip}
        className="absolute right-6 top-6 z-10 text-xs font-medium text-white/70"
      >
        Skip
      </button>
      <div className="w-[min(420px,46svh)]">
        <RegistrationLogoCloud />
      </div>
      {ticketName ? (
        <TearTicket name={ticketName} onTear={onStart} />
      ) : (
        <>
          <h1 className="text-xl font-semibold leading-[1.1] tracking-[-0.03em] lg:text-[56px]">
            BluePrint
            <em className="block font-source-serif text-[1.2em] font-normal">
              Tech Week
            </em>
          </h1>
          <p className="mt-3 text-sm leading-[1.45] text-white/80">
            Dare to imagine.
            <br />
            Jan 28–30, 2027 in Vancouver
          </p>
          <BluePrintButton
            onClick={onStart}
            className="z-10 mt-10 w-full max-w-[342px]"
          >
            Get started
          </BluePrintButton>
        </>
      )}
    </section>
  );
}
