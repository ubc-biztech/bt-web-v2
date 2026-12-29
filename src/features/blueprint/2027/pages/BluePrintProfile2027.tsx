import Link from "next/link";
import { ChevronRight, FileText, LinkIcon, LogOut, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/util/auth";
import BluePrintLayout from "../BluePrintLayout";
import BluePrintButton from "../components/BluePrintButton";
import PersonAvatar from "../components/PersonAvatar";
import ProfileCard from "../components/ProfileCard";
import SmsSwitch from "../components/SmsSwitch";
import { BLUEPRINT_2027_PATH, DESKTOP_PANEL } from "../constants";
import { useProfile } from "../queries/profile";

const editPath = `${BLUEPRINT_2027_PATH}/profile/edit`;

export default function BluePrintProfile2027() {
  const { data: profile } = useProfile();
  const backLink = { href: BLUEPRINT_2027_PATH, label: "Home" };

  if (!profile) return <BluePrintLayout title="Profile" backLink={backLink} />;

  const missing = [
    !profile.linkedin && "Add your LinkedIn",
    !profile.bio && "Add a short bio",
    !profile.phone && "Add your phone number",
    !profile.resume && "Add your resume",
  ].filter(Boolean);
  const progress = 100 - missing.length * 25;

  return (
    <BluePrintLayout title="Profile" hideTitle backLink={backLink}>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[320px_1fr] lg:items-start lg:gap-8">
        <div className={cn("flex flex-col gap-4 lg:p-6", DESKTOP_PANEL)}>
          <div className="flex flex-col items-center gap-2 text-center">
            <PersonAvatar
              name={profile.name}
              className="size-[72px] bg-bp-accent-soft text-lg text-bp-accent"
            />
            <h1 className="text-md font-semibold leading-tight tracking-[-0.02em]">
              {profile.name}
            </h1>
            <p className="text-xs leading-[1.45] text-bp-muted">
              {[profile.program, profile.school].filter(Boolean).join(" at ")}
            </p>
            <p className="break-words text-xs leading-[1.45]">{profile.bio}</p>
            <Link
              href={`${BLUEPRINT_2027_PATH}/pass`}
              className="flex items-center gap-1 rounded-full bg-bp-success/10 px-3 py-1 text-[12px] font-medium text-bp-success"
            >
              View pass
              <ChevronRight size={14} />
            </Link>
          </div>
          <BluePrintButton asChild variant="secondary">
            <Link href={editPath}>
              <Pencil size={16} />
              Edit profile
            </Link>
          </BluePrintButton>
          {missing.length > 0 && (
            <Link
              href={editPath}
              className="rounded-2xl border border-bp-accent-soft bg-bp-accent-wash p-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-bp-accent">
                  Profile {progress}% done
                </h2>
                <p className="text-[12px] font-medium text-bp-muted">
                  {missing[0]}
                </p>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-bp-accent"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </Link>
          )}
        </div>
        <div className="flex flex-col gap-4 lg:block lg:columns-2 lg:[&>*]:mb-4 lg:[&>*]:break-inside-avoid">
          {profile.linkedin && (
            <ProfileCard title="Links">
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="mt-2.5 flex items-center gap-2 text-xs font-medium text-bp-accent"
              >
                <LinkIcon size={16} className="shrink-0 text-bp-muted" />
                <span className="truncate">
                  {profile.linkedin.replace(/^https:\/\/(www\.)?/, "")}
                </span>
              </a>
            </ProfileCard>
          )}
          <ProfileCard title="Interests">
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {profile.interests.map((interest) => (
                <li
                  key={interest}
                  className="rounded-lg bg-bp-accent-soft px-3 py-1.5 text-xs font-semibold text-bp-accent"
                >
                  {interest}
                </li>
              ))}
            </ul>
          </ProfileCard>
          <ProfileCard title="Resume">
            <p className="mt-2.5 flex items-center gap-2 text-xs font-medium">
              <FileText size={16} className="shrink-0 text-bp-accent" />
              <span className="mr-auto truncate">
                {profile.resume || "None added"}
              </span>
              {profile.resume && (
                <span className="text-[12px] text-bp-subtle">
                  {profile.shareResume ? "Shared" : "Private"}
                </span>
              )}
            </p>
          </ProfileCard>
          <ProfileCard title="Text messages">
            <div className="mt-2.5">
              <SmsSwitch />
            </div>
          </ProfileCard>
          <ProfileCard
            title="What others can see"
            rows={{
              "Visible in People": profile.visible ? "On" : "Off",
              "Resume for partners": profile.shareResume ? "On" : "Off",
              "Coffee chats": profile.openToChats ? "Open" : "Off",
            }}
          />
          <ProfileCard
            title="Event details"
            rows={{
              Dietary:
                profile.dietary === "Other"
                  ? profile.otherDietary || "Other"
                  : profile.dietary,
              Accessibility: profile.accessibility || "None added",
              Phone: profile.phone || "None added",
            }}
          />
          <ProfileCard title="Account" rows={{ Email: profile.email }} />
          <button
            type="button"
            onClick={() => void logout()}
            className="flex w-fit items-center gap-2 text-sm font-medium text-bp-error"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </div>
    </BluePrintLayout>
  );
}
