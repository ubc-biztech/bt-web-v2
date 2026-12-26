import type { ReactNode } from "react";
import Image from "next/image";
import { nightShader } from "../shaders";
import ShaderCanvas from "./ShaderCanvas";

export default function PassCard({
  subtitle,
  footer,
  children,
}: {
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-md select-none overflow-hidden rounded-[20px] border border-bp-border bg-white shadow-[0_8px_24px_rgba(13,26,51,0.1)]">
      <header className="relative isolate bg-[#03040a] px-5 pb-[18px] pt-8 text-white">
        <ShaderCanvas shader={nightShader} className="absolute inset-0 -z-10" />
        <span className="absolute left-1/2 top-2.5 h-[9px] w-12 -translate-x-1/2 rounded-[5px] bg-bp-sunken" />
        <Image
          src="/assets/2027/blueprint/biztech-logo.svg"
          alt="UBC BizTech"
          width={84}
          height={13}
        />
        <p className="mt-4 text-md font-semibold leading-tight tracking-[-0.02em]">
          BluePrint{" "}
          <em className="font-source-serif text-lg font-normal">Tech Week</em>
        </p>
        <p className="mt-1 text-[12px] leading-[1.4]">{subtitle}</p>
      </header>
      {children}
      <footer className="flex items-center justify-between bg-black px-[18px] py-3 text-xs font-medium uppercase text-white">
        {footer}
      </footer>
    </article>
  );
}
