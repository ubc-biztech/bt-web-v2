import type { ReactNode } from "react";
import { Calendar } from "lucide-react";
import Galaxy from "./Galaxy";

export default function HomeHero({
  name,
  status,
  children,
}: {
  name: string;
  status: string;
  children: ReactNode;
}) {
  return (
    <section className="relative isolate -mx-5 -mt-6 overflow-hidden rounded-b-[24px] bg-black px-5 py-6 text-white md:mx-0 md:mt-0 md:rounded-[20px] lg:flex lg:items-center lg:justify-between lg:gap-10 lg:p-8">
      <Galaxy />
      <div className="absolute inset-y-0 right-0 -z-10 hidden w-3/5 bg-gradient-to-l from-black via-black/75 to-transparent lg:block" />
      <div>
        <h1 className="text-xl font-semibold leading-[1.1] tracking-[-0.03em] lg:text-[40px]">
          Welcome, <em className="font-source-serif font-normal">{name}.</em>
        </h1>
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-white/80">
          <Calendar size={16} />
          {status}
        </p>
      </div>
      {children}
    </section>
  );
}
