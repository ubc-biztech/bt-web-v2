import { schibstedGrotesk } from "@/styles/fonts";

export const BLUEPRINT_2027_ENABLED =
  process.env.NEXT_PUBLIC_BLUEPRINT_2027_PORTAL === "true";

export const BLUEPRINT_2027_PATH = "/companion/blueprint/2027";

export const EXEC_2027_PATH = `${BLUEPRINT_2027_PATH}/exec`;

export const BLUEPRINT_2027_THEME = `${schibstedGrotesk.variable} bg-white font-schibsted text-bp-ink [:where(&)_:is(h1,h2,h3,h4,p)]:text-inherit`;

export const DESKTOP_PANEL =
  "lg:overflow-hidden lg:rounded-2xl lg:border lg:border-bp-border lg:bg-white lg:px-6";

export const DESKTOP_GRID = `lg:grid lg:grid-cols-2 2xl:grid-cols-3 lg:items-start lg:gap-x-10 lg:mt-3 lg:[&>li]:-mb-px ${DESKTOP_PANEL}`;

export const SURFACE =
  "border border-white/80 bg-white/75 shadow-[0_1px_2px_rgba(13,26,51,0.06),0_12px_32px_-12px_rgba(20,71,230,0.18)] lg:border-bp-border lg:bg-white lg:shadow-none";

export const RANK_ORDINALS = ["1st", "2nd", "3rd"];

export const MAX_RANKED_TOURS = RANK_ORDINALS.length;
