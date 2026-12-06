import type { EditableProfile } from "@/components/ProfilePage/EditProfileForm";
import { GetServerSideProps } from "next";
import { fetchBackendFromServer } from "@/lib/db";
import { EditProfilePage } from "@/components/ProfilePage/EditProfilePage";
import FinishProfileCard from "@/components/FinishProfileCard";

interface NFCProfilePageProps {
  profileData: EditableProfile | null;
  missingProfile?: boolean;
  error?: string;
  isOwner?: boolean;
}

const ProfilePage = ({ profileData, missingProfile }: NFCProfilePageProps) => {
  if (missingProfile) {
    return <FinishProfileCard purpose="edit your profile and share it" />;
  }
  return <EditProfilePage profileData={profileData} />;
};

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  try {
    const nextServerContext = {
      request: req,
      response: res,
    };

    const profileData = await fetchBackendFromServer({
      endpoint: `/profiles/user`,
      method: "GET",
      authenticatedCall: true,
      nextServerContext,
    });

    return {
      props: {
        profileData,
      },
    };
  } catch (error: any) {
    if (error?.status === 404) {
      return { props: { profileData: null, missingProfile: true } };
    }
    console.error("Error in getServerSideProps:", error);
    return {
      props: {
        profileData: null,
        isOwner: false,
      },
    };
  }
};

export default ProfilePage;
