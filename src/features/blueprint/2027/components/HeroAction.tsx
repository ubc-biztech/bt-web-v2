import type { ReactNode } from "react";
import Image from "next/image";

export default function HeroAction({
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
    <div className="mt-5 flex flex-col border-t border-white/15 pt-4 lg:mt-0 lg:w-[400px] lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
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
      <h2 className="mt-2 text-md font-semibold leading-tight tracking-[-0.02em]">
        {title}
      </h2>
      <p className="mb-4 mt-1 text-xs leading-[1.45] text-white/80">
        {description}
      </p>
      {children}
    </div>
  );
}
