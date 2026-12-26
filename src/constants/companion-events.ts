import { createElement, type ComponentType } from "react";
import ProductPlus2026 from "@/features/product+/2026/ProductPlus2026";
import type { ProductPlusPage } from "@/features/product+/2026/access";
import Blueprint2025 from "@/features/blueprint/2025/Blueprint2025";
import BlueprintLogo from "@/assets/2025/blueprint/logo.png";
import ProductXLogo from "@/assets/2025/productx/logo.png";
import Kickstart2026, {
  AdminRoute,
  GrantRoute,
  CatalogRoute,
  SearchRoute,
  CompanyRoute,
  PortfolioHistoryRoute,
  PortfolioRoute,
  LeaderboardRoute,
} from "@/features/btx/Kickstart2026";
import TeamRoute from "@/features/btx/TeamPage";
import Kickstart2025 from "@/features/kickstart/2025/Kickstart2025";
import KickstartLogo from "@/assets/2025/kickstart/logo.png";
import BluePrint2026 from "@/features/blueprint/2026/BluePrint2026";
import BluePrintProfile2026 from "@/features/blueprint/2026/pages/BluePrintProfile2026";
import BluePrintPartnerDatabase2026 from "@/features/blueprint/2026/pages/BluePrintPartnerDatabase2026";
import BluePrintQuests2026 from "@/features/blueprint/2026/pages/BluePrintQuests2026";
import BluePrintCompanies2026 from "@/features/blueprint/2026/pages/BluePrintCompanies2026";
import BluePrintMBTI2026 from "@/features/blueprint/2026/pages/BluePrintMBTI2026";
import BluePrintDiscover2026 from "@/features/blueprint/2026/pages/BluePrintDiscover2026";
import BluePrintConnections2026 from "@/features/blueprint/2026/pages/BluePrintConnections2026";
import { BLUEPRINT_2027_ENABLED } from "@/features/blueprint/2027/constants";
import BluePrint2027 from "@/features/blueprint/2027/BluePrint2027";
import BluePrintOnboarding2027 from "@/features/blueprint/2027/pages/BluePrintOnboarding2027";
import BluePrintSchedule2027 from "@/features/blueprint/2027/pages/BluePrintSchedule2027";
import BluePrintTours2027 from "@/features/blueprint/2027/pages/BluePrintTours2027";
import BluePrintTourRanking2027 from "@/features/blueprint/2027/pages/BluePrintTourRanking2027";
import BluePrintOpenTours2027 from "@/features/blueprint/2027/pages/BluePrintOpenTours2027";
import BluePrintChats2027 from "@/features/blueprint/2027/pages/BluePrintChats2027";
import BluePrintAvailability2027 from "@/features/blueprint/2027/pages/BluePrintAvailability2027";
import BluePrintPartner2027 from "@/features/blueprint/2027/pages/BluePrintPartner2027";
import BluePrintPass2027 from "@/features/blueprint/2027/pages/BluePrintPass2027";
import BluePrintScanBooth2027 from "@/features/blueprint/2027/pages/BluePrintScanBooth2027";
import BluePrintNotifications2027 from "@/features/blueprint/2027/pages/BluePrintNotifications2027";
import BluePrintEditProfile2027 from "@/features/blueprint/2027/pages/BluePrintEditProfile2027";
import BluePrintProfile2027 from "@/features/blueprint/2027/pages/BluePrintProfile2027";
import ExecOverview2027 from "@/features/blueprint/2027/pages/ExecOverview2027";
import ExecProgram2027 from "@/features/blueprint/2027/pages/ExecProgram2027";
import ExecTourAssignments2027 from "@/features/blueprint/2027/pages/ExecTourAssignments2027";
import ProductX2025 from "@/features/productX/2025/ProductX2025";
import CreateTeam from "@/features/kickstart/2025/team/create";
import JoinTeam from "@/features/kickstart/2025/team/join";
import Index from "@/features/kickstart/2025/team";
import Invest from "@/features/kickstart/2025/invest/Invest";

export type DynamicPageProps = {
  event: Event;
  params: Record<string, string>;
  eventId: string;
  year: string;
};

type EventPages = Record<string, React.ComponentType<DynamicPageProps & any>>;

export interface Event {
  activeUntil: Date;
  eventID: string;
  year: number;
  ChildComponent: ComponentType<any>;
  pages?: EventPages;
  options: {
    disableWelcomeHeader?: boolean;
    BiztechLogo: string;
    Logo: string;
    BackgroundImage?: string;
    title: string;
    date: string;
    location: string;
    colors: {
      primary: string;
      background: string;
    };
    landing?: string;
    getScheduleData: (regData: any) => Array<{ date: string; title: string }>;
    welcomeData: string[];
    headers: Array<{ text: string; id?: string; route?: string }>;
  };
}

function createProductPlusPage(
  page: ProductPlusPage,
): ComponentType<DynamicPageProps> {
  return function ProductPlusCompanionPage() {
    return createElement(ProductPlus2026, { page });
  };
}

const bluePrint2027: Event = {
  activeUntil: new Date("2027-01-31T08:00:00Z"),
  eventID: "blueprint",
  year: 2027,
  ChildComponent: BluePrint2027,
  pages: {
    onboarding: BluePrintOnboarding2027,
    schedule: BluePrintSchedule2027,
    tours: BluePrintTours2027,
    "tours/ranking": BluePrintTourRanking2027,
    "tours/open": BluePrintOpenTours2027,
    chats: BluePrintChats2027,
    "chats/availability": BluePrintAvailability2027,
    "chats/partners/[partnerId]": BluePrintPartner2027,
    pass: BluePrintPass2027,
    "pass/scan": BluePrintScanBooth2027,
    notifications: BluePrintNotifications2027,
    profile: BluePrintProfile2027,
    "profile/edit": BluePrintEditProfile2027,
    exec: ExecOverview2027,
    "exec/program": ExecProgram2027,
    "exec/tours": ExecTourAssignments2027,
  },
  options: {
    disableWelcomeHeader: true,
    BiztechLogo: BlueprintLogo.src,
    Logo: BlueprintLogo.src,
    title: "BluePrint 2027",
    date: "January 28–30, 2027",
    location: "",
    colors: { primary: "#1447e6", background: "#ffffff" },
    getScheduleData: () => [],
    welcomeData: [],
    headers: [],
  },
};

// Companion convention:
// - Event-specific UI lives in `src/components/companion/<event>/<year>/...`
// - Canonical runtime routes live in `src/pages/companion/[event]/[year]`
// - Keep shared cross-event UI in neutral folders (e.g. navigation, badges, connections).
const Events: Event[] = [
  ...(BLUEPRINT_2027_ENABLED ? [bluePrint2027] : []),
  {
    eventID: "kickstart",
    year: 2026,
    activeUntil: new Date("2026-12-01T05:00:00Z"),
    ChildComponent: Kickstart2026,
    pages: {
      btx: Kickstart2026,
      "btx/admin": AdminRoute,
      "btx/admin/grants": GrantRoute,
      "btx/catalog": CatalogRoute,
      "btx/search": SearchRoute,
      "btx/company/[projectId]": CompanyRoute,
      "btx/portfolio": PortfolioRoute,
      "btx/leaderboard": LeaderboardRoute,
      "btx/portfolio/history": PortfolioHistoryRoute,
      "btx/my-company": TeamRoute,
    },
    options: {
      title: "KickStart 2026",
      BiztechLogo: "/assets/btx/sidebar/emblem.svg",
      Logo: "/assets/btx/sidebar/wordmark.svg",
      disableWelcomeHeader: true,
      date: "",
      location: "",
      colors: { primary: "#38bdf8", background: "#020617" },
      getScheduleData: () => [],
      welcomeData: [],
      headers: [],
    },
  },
  {
    activeUntil: new Date("2026-10-30"),
    eventID: "product+",
    year: 2026,
    ChildComponent: ProductPlus2026,
    pages: {
      portal: createProductPlusPage("portal"),
      myteam: createProductPlusPage("myteam"),
      submission: createProductPlusPage("submission"),
      productarena: createProductPlusPage("productarena"),
      admin: createProductPlusPage("admin"),
    },
    options: {
      disableWelcomeHeader: true,
      BiztechLogo: "/favicon/favicon.ico",
      Logo: "/favicon/favicon.ico",
      title: "Product+ 2026",
      date: "October 18–25, 2026",
      location: "UBC",
      colors: {
        primary: "#6150b8",
        background: "#f7f4ff",
      },
      getScheduleData: () => [],
      welcomeData: [],
      headers: [],
    },
  },
  {
    activeUntil: new Date("2025-01-31"),
    eventID: "blueprint",
    year: 2025,
    ChildComponent: Blueprint2025,
    options: {
      disableWelcomeHeader: true,
      BiztechLogo: BlueprintLogo.src,
      Logo: BlueprintLogo.src,
      title: "BluePrint 2025",
      date: "January 25, 2025",
      location: "Robson Square, Vancouver",
      colors: {
        primary: "linear-gradient(180deg, white, white)",
        background: "linear-gradient(180deg, #040C12, #030608)",
      },
      getScheduleData: (regData) => [],
      welcomeData: [],
      headers: [
        { text: "Schedule", id: "schedule" },
        { text: "Points", id: "points" },
        { text: "Showcase", id: "showcase" },
      ],
    },
  },
  {
    activeUntil: new Date("2025-03-22"),
    eventID: "productx",
    year: 2025,
    ChildComponent: ProductX2025,
    options: {
      disableWelcomeHeader: true,
      BiztechLogo: ProductXLogo.src,
      Logo: ProductXLogo.src,
      title: "ProductX 2025",
      date: "March 22, 2025",
      location: "Henry Angus, UBC",
      colors: {
        primary: "linear-gradient(180deg, white, white)",
        background: "linear-gradient(180deg, #040C12, #030608)",
      },
      getScheduleData: (regData) => [],
      welcomeData: [],
      headers: [
        { text: "Schedule", id: "schedule" },
        { text: "Points", id: "points" },
        { text: "Showcase", id: "showcase" },
      ],
    },
  },
  {
    activeUntil: new Date("2025-11-27"),
    eventID: "kickstart",
    year: 2025,
    ChildComponent: Kickstart2025,
    pages: {
      "team/create": CreateTeam,
      "team/join": JoinTeam,
      team: Index,
      invest: Invest,
    },
    options: {
      disableWelcomeHeader: true,
      BiztechLogo: KickstartLogo.src,
      Logo: KickstartLogo.src,
      title: "Kickstart 2025",
      date: "November 19, 2025",
      location: "idk, UBC",
      colors: {
        primary: "#111111",
        background: "#111111",
      },
      getScheduleData: (regData) => [],
      welcomeData: [],
      headers: [],
    },
  },
  {
    activeUntil: new Date("2026-01-25"),
    eventID: "blueprint",
    year: 2026,
    ChildComponent: BluePrint2026,
    pages: {
      "profile/[profileId]": BluePrintProfile2026,
      "partner-database": BluePrintPartnerDatabase2026,
      quests: BluePrintQuests2026,
      companies: BluePrintCompanies2026,
      MBTI: BluePrintMBTI2026,
      discover: BluePrintDiscover2026,
      connections: BluePrintConnections2026,
    },
    options: {
      disableWelcomeHeader: true,
      BiztechLogo: BlueprintLogo.src,
      Logo: BlueprintLogo.src,
      title: "BluePrint 2026",
      date: "January 24, 2026",
      location: "UBC Robson Square",
      colors: {
        primary: "#EBEBEB",
        background: "#070707",
      },
      getScheduleData: (regData) => [],
      welcomeData: [],
      headers: [],
    },
  },
];

export default Events;
