import localFont from "next/font/local";

export const bricolageGrotesque = localFont({
  src: "../assets/fonts/bricolage-grotesque.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
  preload: false,
});

export const schibstedGrotesk = localFont({
  src: "../assets/fonts/schibsted-grotesk.woff2",
  variable: "--font-schibsted",
  weight: "400 700",
  display: "swap",
  preload: false,
});
