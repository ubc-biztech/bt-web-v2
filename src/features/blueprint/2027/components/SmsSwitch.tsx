import Link from "next/link";
import { BLUEPRINT_2027_PATH } from "../constants";
import { useProfile, useSaveProfile } from "../queries/profile";
import ProfileSwitch from "./ProfileSwitch";

export default function SmsSwitch() {
  const { data: profile } = useProfile();
  const { mutate: saveProfile } = useSaveProfile();

  if (!profile) return null;

  if (!profile.phone) {
    return (
      <p className="flex justify-between gap-4 text-xs font-medium">
        Text me important updates
        <Link
          href={`${BLUEPRINT_2027_PATH}/profile/edit`}
          className="shrink-0 font-semibold text-bp-accent"
        >
          Add phone number
        </Link>
      </p>
    );
  }

  return (
    <ProfileSwitch
      label="Text me important updates"
      hint={`Room changes, tour reminders and chat updates to ${profile.phone}.`}
      checked={profile.smsUpdates}
      onChange={({ target }) =>
        saveProfile({ ...profile, smsUpdates: target.checked })
      }
    />
  );
}
