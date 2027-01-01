import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { useQueryClient } from "@tanstack/react-query";
import { useUserAttributes } from "@/queries/user";
import { membersQuery } from "@/queries/members";

export default function AdminNavigation() {
  const { events } = useRouter();
  const { data: user } = useUserAttributes();
  const client = useQueryClient();
  const [destination, setDestination] = useState("");

  const active = useRef("");
  useEffect(() => {
    function start(url: string) {
      active.current = url;
      const path = url.split(/[?#]/)[0];
      const members = path === "/admin/manage-members";
      const stats = path === "/admin/statistics";
      const event = /^\/admin\/event\/[^/]+\/[^/]+\/?$/.test(path);
      setDestination(
        members
          ? "Manage Members"
          : stats
            ? "Statistics"
            : event
              ? "Event Data"
              : "",
      );
      // Start the authenticated request alongside navigation, only on actual visits.
      const account = user?.sub || user?.email;
      if ((members || stats) && user?.isAdmin && account) {
        void client.prefetchQuery(membersQuery(account));
      }
    }
    function finish(url: string) {
      if (url === active.current) setDestination("");
    }
    function cancel(_: unknown, url: string) {
      finish(url);
    }
    events.on("routeChangeStart", start);
    events.on("routeChangeComplete", finish);
    events.on("routeChangeError", cancel);
    return () => {
      events.off("routeChangeStart", start);
      events.off("routeChangeComplete", finish);
      events.off("routeChangeError", cancel);
    };
  }, [events, client, user]);

  if (!destination) return null;
  return (
    <div
      role="progressbar"
      aria-label={`Loading ${destination}`}
      className="pointer-events-none fixed inset-x-0 top-16 z-50 h-1 overflow-hidden bg-bt-blue-400 md:left-[250px] md:top-0"
    >
      <div className="admin-travel h-full bg-bt-green-300" />
    </div>
  );
}
