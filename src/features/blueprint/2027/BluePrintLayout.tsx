import type { ReactNode } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  ArrowLeft,
  Bell,
  Building2,
  Calendar,
  House,
  QrCode,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import BluePrintToaster from "./components/BluePrintToaster";
import PersonAvatar from "./components/PersonAvatar";
import ShaderCanvas from "./components/ShaderCanvas";
import Sidebar from "./components/Sidebar";
import { BLUEPRINT_2027_PATH, BLUEPRINT_2027_THEME } from "./constants";
import { useHasPass } from "./queries/home";
import { useNotifications } from "./queries/notifications";
import { useIsPartner } from "./queries/partner";
import { useProfile } from "./queries/profile";
import { daylightShader } from "./shaders";

const tabs = [
  { slug: "", label: "Home", icon: House },
  { slug: "schedule", label: "Schedule", icon: Calendar },
  { slug: "tours", label: "Office tours", icon: Building2 },
  { slug: "chats", label: "Coffee chats", icon: Users },
];

export default function BluePrintLayout({
  title,
  description,
  backLink,
  hideTitle,
  narrow,
  immersive,
  action,
  children,
}: {
  title: string;
  description?: string;
  backLink?: { href: string; label: string };
  hideTitle?: boolean;
  narrow?: boolean;
  immersive?: boolean;
  action?: ReactNode;
  children?: ReactNode;
}) {
  const { slug } = useRouter().query;
  const activeSlug = slug?.[0] ?? "";
  const hasPass = useHasPass();
  const isPartner = useIsPartner();
  const { data: profile } = useProfile();
  const hasUnread = useNotifications()?.some(({ read }) => !read);
  const visibleTabs = isPartner
    ? tabs.filter(({ slug }) => slug !== "tours")
    : tabs;
  const sidebarGroups = [
    {
      label: "BluePrint",
      links: visibleTabs.map(({ slug, ...tab }) => ({
        ...tab,
        href: `${BLUEPRINT_2027_PATH}/${slug}`,
      })),
    },
    {
      label: "You",
      links: [
        ...(hasPass
          ? [
              {
                href: `${BLUEPRINT_2027_PATH}/pass`,
                label: "My pass",
                icon: QrCode,
              },
            ]
          : []),
        {
          href: `${BLUEPRINT_2027_PATH}/notifications`,
          label: "Notifications",
          icon: Bell,
          hasBadge: hasUnread,
        },
      ],
    },
  ];

  return (
    <div
      className={cn(
        BLUEPRINT_2027_THEME,
        "relative isolate min-h-screen bg-[#f9faff]",
        !immersive && "lg:bg-bp-canvas lg:pl-[248px]",
      )}
    >
      <ShaderCanvas
        shader={daylightShader}
        className={cn("fixed inset-0 -z-10", !immersive && "lg:hidden")}
      />
      <Head>
        <title>{`${title} | BluePrint 2027`}</title>
        <meta name="theme-color" content="#f9faff" key="theme-color" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@1,60,400&display=swap"
        />
      </Head>
      {!immersive && (
        <Sidebar
          tag={isPartner ? "Partner" : "Attendee"}
          groups={sidebarGroups}
          activeHref={`${BLUEPRINT_2027_PATH}/${activeSlug}`}
          person={{
            name: profile?.name ?? "",
            href: `${BLUEPRINT_2027_PATH}/profile`,
          }}
        />
      )}
      {!immersive && (
        <header className="fixed inset-x-0 top-0 z-40 border-b border-bp-border bg-[#f9faff] lg:hidden">
          <div className="mx-auto flex h-14 max-w-md items-center gap-3 pl-5 pr-4 md:max-w-2xl">
            {hasPass && (
              <Link
                href={`${BLUEPRINT_2027_PATH}/pass`}
                className="flex items-center gap-2 rounded-lg border border-bp-border-strong bg-white/60 px-3 py-2 text-xs font-semibold leading-[1.35] tracking-[-0.01em] text-bp-accent"
              >
                <QrCode size={16} strokeWidth={1.75} absoluteStrokeWidth />
                My pass
              </Link>
            )}
            <Link
              href={`${BLUEPRINT_2027_PATH}/notifications`}
              aria-label={hasUnread ? "Unread notifications" : "Notifications"}
              className="relative ml-auto flex size-9 items-center justify-center text-bp-muted"
            >
              <Bell size={20} strokeWidth={1.75} absoluteStrokeWidth />
              {hasUnread && (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-bp-error" />
              )}
            </Link>
            <Link href={`${BLUEPRINT_2027_PATH}/profile`} aria-label="Profile">
              <PersonAvatar
                name={profile?.name ?? ""}
                className="size-8 bg-bp-accent-soft text-bp-accent"
              />
            </Link>
          </div>
        </header>
      )}
      <main
        className={cn(
          "mx-auto max-w-md px-5 pb-32 pt-20 md:max-w-2xl lg:pb-16",
          immersive
            ? "pt-10 lg:max-w-6xl lg:px-8 lg:pt-14"
            : "lg:mx-0 lg:px-12 lg:pt-10",
          !immersive && (narrow ? "lg:max-w-3xl" : "lg:max-w-[1440px]"),
        )}
      >
        {backLink && (
          <Link
            href={backLink.href}
            className="mb-5 flex w-fit items-center gap-1.5 text-xs font-semibold leading-[1.35] tracking-[-0.01em] text-bp-accent"
          >
            <ArrowLeft size={16} />
            {backLink.label}
          </Link>
        )}
        {!hideTitle && (
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl font-semibold leading-[1.1] tracking-[-0.03em] lg:text-[36px]">
              {title}
            </h1>
            {action}
          </div>
        )}
        {description && (
          <p className="mt-1 text-xs leading-[1.45] text-bp-muted">
            {description}
          </p>
        )}
        {children}
      </main>
      {!immersive && (
        <nav
          aria-label="BluePrint navigation"
          className="fixed inset-x-2.5 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md rounded-[32px] border border-white bg-white px-[5px] py-1.5 shadow-[0_8px_24px_rgba(13,26,51,0.1)] lg:hidden"
        >
          {visibleTabs.map(({ slug, label, icon: Icon }) => (
            <Link
              key={slug}
              href={`${BLUEPRINT_2027_PATH}/${slug}`}
              aria-current={slug === activeSlug ? "page" : undefined}
              className="flex flex-1 flex-col items-center gap-[3px] whitespace-nowrap pb-[7px] pt-2 text-[12px] font-medium leading-[1.3] text-bp-muted aria-[current=page]:text-bp-accent"
            >
              <Icon size={22} strokeWidth={1.75} absoluteStrokeWidth />
              {label}
            </Link>
          ))}
        </nav>
      )}
      <BluePrintToaster />
    </div>
  );
}
