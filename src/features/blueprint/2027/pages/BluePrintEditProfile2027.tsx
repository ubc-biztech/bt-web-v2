import { useRouter } from "next/router";
import { toast } from "@/components/ui/use-toast";
import BluePrintLayout from "../BluePrintLayout";
import ProfileForm from "../components/ProfileForm";
import { BLUEPRINT_2027_PATH } from "../constants";
import { useProfile, useSaveProfile } from "../queries/profile";

const profilePath = `${BLUEPRINT_2027_PATH}/profile`;

export default function BluePrintEditProfile2027() {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { mutate: saveProfile } = useSaveProfile();

  return (
    <BluePrintLayout
      narrow
      title="Edit profile"
      backLink={{ href: profilePath, label: "Profile" }}
    >
      {profile && (
        <ProfileForm
          profile={profile}
          onSave={(changes) => {
            saveProfile(changes);
            toast({
              title: "Profile saved",
              description: "Your changes are live.",
            });
            void router.push(profilePath);
          }}
        />
      )}
    </BluePrintLayout>
  );
}
