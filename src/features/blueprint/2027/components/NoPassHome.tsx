import { cn } from "@/lib/utils";
import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import BluePrintButton from "./BluePrintButton";
import HomeSection from "./HomeSection";
import { SURFACE } from "../constants";

const lockedFeatures = [
  { title: "Office tours", description: "Rank and book Friday tours." },
  {
    title: "Coffee chats",
    description: "Book Saturday chats with partners and speakers.",
  },
  { title: "My schedule", description: "Save sessions and plan your days." },
];

export default function NoPassHome() {
  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-16">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-xl font-semibold leading-[1.1] tracking-[-0.03em]">
            Your BluePrint
            <br />
            <em className="font-source-serif font-normal">starts here.</em>
          </h1>
          <p className="mt-2 text-sm leading-[1.45] text-bp-muted">
            Dare to imagine. Three days of keynotes, office tours and networking
            with Vancouver tech.
          </p>
        </div>
        <section className="flex flex-col rounded-[20px] bg-white/75 p-5">
          <p className="text-[12px] font-medium text-bp-accent">Start here</p>
          <h2 className="mt-3 text-md font-semibold leading-tight tracking-[-0.02em]">
            Get your BluePrint pass
          </h2>
          <p className="mb-3 mt-2 text-xs leading-[1.45] text-bp-muted">
            Register with your BizTech account to unlock everything below.
          </p>
          <BluePrintButton asChild>
            <Link href="/event/blueprint/2027/register">
              Get your pass
              <ArrowUpRight size={16} />
            </Link>
          </BluePrintButton>
        </section>
      </div>
      <HomeSection title="Unlock with your pass">
        <ul className="flex flex-col gap-3">
          {lockedFeatures.map(({ title, description }) => (
            <li
              key={title}
              className={cn(
                "flex items-center gap-3.5 rounded-xl p-4",
                SURFACE,
              )}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-bp-sunken text-bp-muted">
                <Lock size={16} />
              </span>
              <div>
                <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
                  {title}
                </h3>
                <p className="text-xs leading-[1.45] text-bp-muted">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </HomeSection>
    </div>
  );
}
