import { RegistrationLogoCloud } from "@/features/registrationForms/blueprint-2027/components/RegistrationLogoCloud";
import { fullscreenNightShader } from "../shaders";
import BluePrintButton from "./BluePrintButton";
import ShaderCanvas from "./ShaderCanvas";

export default function OnboardingWelcome({
  onStart,
  onSkip,
}: {
  onStart: () => void;
  onSkip: () => void;
}) {
  return (
    <section className="fixed inset-0 isolate z-50 flex flex-col items-center justify-center overflow-hidden bg-[#03040a] px-6 text-center text-white">
      <ShaderCanvas
        shader={fullscreenNightShader}
        className="absolute inset-0 -z-10"
      />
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
    </section>
  );
}
