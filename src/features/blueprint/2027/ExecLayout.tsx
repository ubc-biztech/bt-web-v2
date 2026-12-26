import type { ReactNode } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { Building2, Calendar, House } from "lucide-react";
import { cn } from "@/lib/utils";
import BluePrintToaster from "./components/BluePrintToaster";
import Sidebar from "./components/Sidebar";
import {
  BLUEPRINT_2027_PATH,
  BLUEPRINT_2027_THEME,
  EXEC_2027_PATH,
} from "./constants";
import { useProfile } from "./queries/profile";

const groups = [
  {
    label: "Plan",
    links: [
      { href: EXEC_2027_PATH, label: "Overview", icon: House },
      { href: `${EXEC_2027_PATH}/program`, label: "Program", icon: Calendar },
      {
        href: `${EXEC_2027_PATH}/tours`,
        label: "Tour assignments",
        icon: Building2,
      },
    ],
  },
];

export default function ExecLayout({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const { slug } = useRouter().query;
  const { data: profile } = useProfile();
  const activeHref = [BLUEPRINT_2027_PATH].concat(slug ?? []).join("/");

  return (
    <div
      className={cn(
        BLUEPRINT_2027_THEME,
        "min-h-screen bg-bp-canvas lg:pl-[248px]",
      )}
    >
      <Head>
        <title>{`${title} | BluePrint 2027 Exec`}</title>
      </Head>
      <Sidebar
        tag="Exec"
        groups={groups}
        activeHref={activeHref}
        person={{
          name: profile?.name ?? "",
          href: `${BLUEPRINT_2027_PATH}/profile`,
        }}
      />
      <nav
        aria-label="Exec navigation"
        className="flex gap-1 overflow-x-auto border-b border-bp-border bg-white px-3 py-2 lg:hidden"
      >
        {groups
          .flatMap(({ links }) => links)
          .map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={href === activeHref ? "page" : undefined}
              className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-bp-muted aria-[current=page]:bg-bp-accent-wash aria-[current=page]:font-semibold aria-[current=page]:text-bp-accent"
            >
              {label}
            </Link>
          ))}
      </nav>
      <main className="flex max-w-[1440px] flex-col gap-7 px-5 pb-16 pt-8 lg:px-12 lg:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold leading-tight tracking-[-0.02em] lg:text-[36px]">
              {title}
            </h1>
            <p className="mt-1.5 text-xs leading-[1.45] text-bp-muted">
              {description}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">{actions}</div>
        </div>
        {children}
      </main>
      <BluePrintToaster />
    </div>
  );
}
