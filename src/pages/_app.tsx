import "@/styles/globals.css";
import "@/styles/animations.css";
import "@/styles/blueprint.css";
import type { AppProps } from "next/app";
import Layout from "./layout";
import Head from "next/head";
import { useRouter } from "next/router";
import { Instrument_Serif, Urbanist } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { QueryProvider } from "@/lib/queryProvider";
import { bricolageGrotesque } from "@/styles/fonts";

const instrument = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument",
  weight: "400",
});

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
});

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // Pages that should NOT use the Layout
  const noLayoutPaths = [
    "/login",
    "/signup",
    "/account-creation",
    "/membership",
    "/onboarding",
    "/register",
    "/verify",
    "/forgot-password",
    "/admin/live-wall",
    "/investments",
    "/year-in-review",
    "/btx",
    "/productplus/audience",
  ];
  const isNoLayoutPage = noLayoutPaths.includes(router.pathname);

  // Companion mode theming
  const isCompanionPath =
    router.pathname.startsWith("/companion") ||
    router.pathname.includes("/companion");
  const isProductPlusPath =
    router.pathname === "/productplus/audience" ||
    (isCompanionPath &&
      router.query.event === "product+" &&
      router.query.year === "2026");
  const isBluePrint2027Path =
    isCompanionPath &&
    router.query.event === "blueprint" &&
    router.query.year === "2027";
  // Only apply Kickstart fonts for Kickstart companion paths
  const isKickstartPath = isCompanionPath && router.query.event === "kickstart";

  const content = (
    <>
      <Head>
        <title>UBC BizTech</title>
        <meta
          name="description"
          content="UBC BizTech - Bridging the gap between business, technology and you. UBC's largest business technology club."
        />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, viewport-fit=cover"
        />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ubcbiztech.com" />
        <meta property="og:title" content="UBC BizTech" />
        <meta
          property="og:description"
          content="UBC BizTech - Bridging the gap between business, technology and you. UBC's largest business technology club."
        />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://ubcbiztech.com" />
        <meta name="twitter:title" content="UBC BizTech" />
        <meta
          name="twitter:description"
          content="UBC BizTech - Bridging the gap between business, technology and you. UBC's largest business technology club."
        />

        {/* Theme and Colors */}
        <meta
          name="theme-color"
          content={
            isProductPlusPath
              ? "#f7f4ff"
              : isCompanionPath
                ? "#030608"
                : "#2A5298"
          }
          key="theme-color"
        />
        {isProductPlusPath ? (
          <meta name="color-scheme" content="light" key="color-scheme" />
        ) : null}

        {/* Favicon */}
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/favicon/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon/favicon-16x16.png"
        />
        <link rel="manifest" href="/favicon/site.webmanifest" />
        <link rel="shortcut icon" href="/favicon/favicon.ico" />
        <meta name="msapplication-TileColor" content="#2A5298" />

        {/* Canonical URL */}
        <link rel="canonical" href="https://ubcbiztech.com" />
      </Head>

      {isProductPlusPath ? (
        <style jsx global>{`
          html,
          body {
            background-color: #f7f4ff;
            color-scheme: light;
          }
        `}</style>
      ) : null}

      <main
        className={`${isCompanionPath && !isProductPlusPath && !isBluePrint2027Path ? "dark" : ""} ${isKickstartPath ? `${bricolageGrotesque.variable} ${instrument.variable}` : ""} ${urbanist.className}`}
      >
        <div className={isCompanionPath ? "min-h-screen" : ""}>
          <Component {...pageProps} />
        </div>
      </main>

      <Analytics />
      <SpeedInsights />
    </>
  );

  if (isBluePrint2027Path) {
    return <QueryProvider>{content}</QueryProvider>;
  }

  if (isCompanionPath) {
    return content;
  }

  if (isNoLayoutPage) {
    return content;
  }

  // Otherwise, wrap it in the Layout
  return (
    <QueryProvider>
      <Layout>{content}</Layout>
    </QueryProvider>
  );
}
