import { schibstedGrotesk } from "@/styles/fonts";

export const BLUEPRINT_2027_ENABLED =
  process.env.NEXT_PUBLIC_BLUEPRINT_2027_PORTAL === "true";

export const BLUEPRINT_2027_PATH = "/companion/blueprint/2027";

export const BLUEPRINT_2027_THEME = `${schibstedGrotesk.variable} bg-white font-schibsted text-bp-ink [:where(&)_:is(h1,h2,h3,h4,p)]:text-inherit`;

export const DESKTOP_GRID = "lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10";

export const SURFACE =
  "border border-white/80 bg-white/65 shadow-[0_1px_2px_rgba(13,26,51,0.06),0_12px_32px_-12px_rgba(20,71,230,0.18)] backdrop-blur-xl";

export const RANK_ORDINALS = ["1st", "2nd", "3rd"];

export const MAX_RANKED_TOURS = RANK_ORDINALS.length;
