import type { ReactNode } from "react";
import Image from "next/image";
import Galaxy from "./Galaxy";

export default function HeroCard({
  label,
  title,
  description,
  children,
}: {
  label: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="relative isolate flex flex-col overflow-hidden rounded-[20px] bg-black p-[22px] text-white lg:p-8">
      <Galaxy />
      <p className="flex items-center gap-2 text-[12px] font-medium">
        <Image
          src="/assets/2027/blueprint/star-active.svg"
          alt=""
          width={16}
          height={16}
          className="-m-1 mr-0"
        />
        {label}
      </p>
      <h2 className="mt-4 text-md font-semibold leading-tight tracking-[-0.02em] lg:mt-20 lg:text-xl">
        {title}
      </h2>
      <p className="mb-5 mt-1.5 text-xs leading-[1.45]">{description}</p>
      {children}
    </section>
  );
}
