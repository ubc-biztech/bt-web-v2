import AdminNavigation from "@/components/AdminNavigation";
import ConfigureAmplifyClientSide from "@/components/ConfigureAmplify";
import Navbar from "@/components/NavBar/Navbar";
import { Toaster } from "@/components/ui/toaster";
import { Urbanist } from "next/font/google";
import { useRouter } from "next/router";
import MembershipPrompt from "@/components/MembershipPrompt";

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
});

const membershipPromptRoutes = new Set([
  "/",
  "/events",
  "/profile",
  "/connections",
]);

const registrationRoutes = new Set([
  "/event/[eventId]/[year]/register",
  "/event/[eventId]/[year]/register/partner",
  "/event/[eventId]/[year]/register/success",
]);

export default function Layout({ children }: any) {
  const router = useRouter();
  const showMembershipPrompt = membershipPromptRoutes.has(router.pathname);
  const isEventData = router.pathname === "/admin/event/[eventId]/[year]";
  const isFeedbackRoute = router.pathname.includes("/feedback");
  const isRegistrationRoute = registrationRoutes.has(router.pathname);

  return (
    <div lang="en" className={`${urbanist.className}`}>
      <div className={`md:pl-[250px]`}>
        <ConfigureAmplifyClientSide />
        <div
          className={`${
            isEventData
              ? "px-4 pb-8 pt-20 sm:px-6 md:py-8 xl:px-10"
              : isRegistrationRoute
                ? "pt-16 md:pt-0"
                : isFeedbackRoute
                  ? "pt-16 px-0 pb-8 md:pt-8 md:px-12 md:pb-12 lg:p-16"
                  : "md:pt-8 pt-24 lg:p-16 md:p-12 p-8"
          } w-full min-h-screen ${isEventData ? "" : "place-content-center"}`}
        >
          {showMembershipPrompt && <MembershipPrompt />}
          {children}
        </div>
      </div>

      <Navbar />
      <AdminNavigation />
      <Toaster />
    </div>
  );
}
