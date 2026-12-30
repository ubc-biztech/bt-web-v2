import { useRouter } from "next/router";
import { DataTable } from "@/components/RegistrationTable/data-table";
import { useCallback, useEffect, useRef, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { GetServerSideProps } from "next";
import { fetchBackend, fetchBackendFromServer } from "@/lib/db";
import {
  eventRegistrationsEndpoint,
  type RegistrationStatusUpdate,
} from "@/lib/registrationQuery";
import type { Audience } from "@/components/EventsDashboard/RegistrationView";
import { Registration } from "@/types/types";
import { BiztechEvent, RegistrationQuestion } from "@/types";
import Link from "next/link";
import {
  ChartLine,
  Eye,
  MessageSquareText,
  Pencil,
  Table2,
  UsersRound,
} from "lucide-react";
import DynamicTabs from "@/components/EventsDashboard/Tabs";
import TeamsTab from "@/components/EventsDashboard/TeamsTab";
import AnalyticsTab from "@/components/EventsDashboard/AnalyticsTab";
import FeedbackTab from "@/components/EventsDashboard/FeedbackTab";
import EventOverviewGraphic from "@/components/EventsDashboard/EventOverviewGraphic";

type Props = {
  initialData: Registration[] | null;
  eventData: any | null;
};

export default function AdminEvent(props: Props) {
  const router = useRouter();
  return (
    <EventDashboard
      key={`${router.query.eventId}/${router.query.year}`}
      {...props}
    />
  );
}

function EventDashboard({ initialData, eventData }: Props) {
  const router = useRouter();
  const eventId = router.query.eventId as string;
  const year = router.query.year as string;
  const [audience, setAudience] = useState<Audience>("attendees");
  const [registrations, setRegistrations] = useState(initialData ?? []);
  const data = initialData === null ? null : registrations;
  const readVersion = useRef(0);
  const [dynamicColumns, setDynamicColumns] = useState<
    ColumnDef<Registration>[]
  >([]);

  const refreshTable = useCallback(async () => {
    const version = ++readVersion.current;
    try {
      const response = await fetchBackend({
        endpoint: eventRegistrationsEndpoint(eventId, year, true),
        method: "GET",
      });
      if (version === readVersion.current) setRegistrations(response.data);
    } catch (error) {
      console.error("Failed to refresh table data:", error);
    }
  }, [eventId, year]);

  const applyRegistrationStatuses = (updates: RegistrationStatusUpdate[]) => {
    if (updates.length === 0) return;
    // A list read already in flight can predate the confirmed write.
    readVersion.current += 1;
    const statuses = new Map(
      updates.map(({ email, registrationStatus }) => [
        email,
        registrationStatus,
      ]),
    );
    setRegistrations((rows) =>
      rows.map((row) => {
        const registrationStatus = statuses.get(row.id);
        return registrationStatus ? { ...row, registrationStatus } : row;
      }),
    );
  };

  useEffect(() => {
    if (router.isReady) {
      if (eventId && year) {
        fetchBackend({
          endpoint: `/events/${eventId}/${year}`,
          method: "GET",
          authenticatedCall: false,
        }).then((eventDetails: BiztechEvent) => {
          const questionColumns =
            eventDetails.registrationQuestions?.map(
              (q: RegistrationQuestion) => ({
                id: q.label,
                header: q.label,
                accessorFn: (row: any) => {
                  return (
                    row.dynamicResponses?.[q.questionId] ??
                    row.dynamicResponses?.[
                      (
                        eventDetails?.registrationQuestionsAlternate as RegistrationQuestion[]
                      )?.find(
                        (altQ: RegistrationQuestion) => altQ.label === q.label,
                      )?.questionId ?? ""
                    ] ??
                    ""
                  );
                },
              }),
            ) || [];
          setDynamicColumns(questionColumns);
        });
      }
    }
  }, [router.isReady, eventId, year]);

  if (!router.isReady) return null;

  const tabs = [
    { label: "Data Table", value: "dataTable", icon: Table2 },
    { label: "Teams", value: "teams", icon: UsersRound },
    { label: "Analytics", value: "analytics", icon: ChartLine },
    { label: "Feedback", value: "feedback", icon: MessageSquareText },
  ];

  const panels = [
    {
      value: "dataTable",
      content: !data ? (
        <div className="flex justify-center items-center h-64">
          <p className="text-white">Event not found</p>
        </div>
      ) : (
        <DataTable
          data={data}
          audience={audience}
          onAudienceChange={setAudience}
          setData={setRegistrations}
          refreshTable={refreshTable}
          applyRegistrationStatuses={applyRegistrationStatuses}
          dynamicColumns={dynamicColumns}
          eventId={eventId}
          year={year}
          eventData={eventData}
        />
      ),
    },
    {
      value: "teams",
      content: (
        <TeamsTab
          eventId={eventId}
          year={year}
          registrations={data || undefined}
        />
      ),
    },
    {
      value: "analytics",
      content: (
        <AnalyticsTab
          registrations={data}
          eventData={eventData}
          audience={audience}
          onAudienceChange={setAudience}
        />
      ),
    },
    {
      value: "feedback",
      content: eventData ? (
        <FeedbackTab eventId={eventId} year={year} eventData={eventData} />
      ) : (
        <div className="text-bt-blue-100 p-4">Loading event data...</div>
      ),
    },
  ];

  return (
    <main className="mx-auto min-w-0 max-w-[1600px] space-y-4 sm:space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-bt-blue-100">Event Data</p>
          <h1 className="break-words text-lg font-semibold leading-tight sm:text-xl">
            {eventData?.ename || eventId}
            {!eventData?.ename?.includes(year) && ` ${year}`}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-bt-blue-0 sm:gap-x-5 sm:text-sm">
          <Link
            href={`/admin/event/${eventId}/${year}/edit`}
            className="flex h-10 items-center gap-1.5 hover:text-white"
          >
            <Pencil className="h-4 w-4" />
            Edit<span className="hidden sm:inline">Event</span>
          </Link>
          <Link
            href={`/event/${eventId}/${year}`}
            className="flex h-10 items-center gap-1.5 hover:text-white"
          >
            <Eye className="h-4 w-4" />
            <span className="sm:hidden">Public Page</span>
            <span className="hidden sm:inline">View Public Page</span>
          </Link>
          {eventData && (
            <EventOverviewGraphic registrations={data} eventData={eventData} />
          )}
        </div>
      </header>
      <DynamicTabs tabs={tabs} panels={panels} />
    </main>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { eventId, year } = context.params as { eventId: string; year: string };
  context.res.setHeader("Cache-Control", "private, no-store");

  try {
    const [registrationData, eventData] = await Promise.all([
      fetchBackendFromServer({
        endpoint: eventRegistrationsEndpoint(eventId, year, true),
        method: "GET",
        nextServerContext: { request: context.req, response: context.res },
      }),
      fetchBackend({
        endpoint: `/events/${eventId}/${year}`,
        method: "GET",
        authenticatedCall: false,
      }),
    ]);

    if (!eventData.registrationQuestions) {
      eventData.registrationQuestions = [];
    }
    if (!eventData.counts) {
      eventData.counts = {};
    }

    return {
      props: {
        initialData: registrationData.data,
        eventData: eventData,
      },
    };
  } catch (error) {
    console.error("Failed to fetch initial data:", error);
    return { props: { initialData: null, eventData: null } };
  }
};
