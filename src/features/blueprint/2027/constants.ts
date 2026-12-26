import { schibstedGrotesk } from "@/styles/fonts";

export const BLUEPRINT_2027_ENABLED =
  process.env.NEXT_PUBLIC_BLUEPRINT_2027_PORTAL === "true";

export const BLUEPRINT_2027_PATH = "/companion/blueprint/2027";

export const BLUEPRINT_2027_THEME = `${schibstedGrotesk.variable} bg-white font-schibsted text-bp-ink [:where(&)_:is(h1,h2,h3,h4,p)]:text-inherit`;

export const DESKTOP_GRID = "lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10";

export const RANK_ORDINALS = ["1st", "2nd", "3rd"];

export const MAX_RANKED_TOURS = RANK_ORDINALS.length;
