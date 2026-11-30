import type { EditableProfile } from "@/components/ProfilePage/EditProfileForm";
import { GetServerSideProps } from "next";
import { fetchBackendFromServer } from "@/lib/db";
import { EditProfilePage } from "@/components/ProfilePage/EditProfilePage";

interface NFCProfilePageProps {
  profileData: EditableProfile | null;
  error?: string;
  isOwner?: boolean;
}

const ProfilePage = ({ profileData, error }: NFCProfilePageProps) => {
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
  } catch (error) {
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
