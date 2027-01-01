import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DBRegistrationStatus, Registration } from "@/types/types";
import {
  AudienceSelect,
  getRegistrationView,
  type AudienceProps,
} from "./RegistrationView";
import EventMetrics from "./EventMetrics";
import { fetchBackend } from "@/lib/db";
import { OVERALL_RATING_QUESTION_ID } from "@/constants/feedbackQuestionTypes";
import {
  Users,
  UserCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  BarChart3,
  GraduationCap,
  Megaphone,
  Utensils,
  BookOpen,
  UserCircle,
  MessageSquareText,
  Star,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const CHART_COLORS = [
  "#75D450",
  "#A2B1D5",
  "#FF8A9E",
  "#FFC960",
  "#9F8AD1",
  "#75CFF5",
  "#FF9AF8",
  "#8AD1C2",
  "#D1C68A",
  "#EB8273",
  "#7F94FF",
  "#C082D6",
];

interface AnalyticsTabProps extends AudienceProps {
  registrations: Registration[] | null;
  eventData: any;
}

interface StatusCount {
  label: string;
  count: number;
  color: string;
  bar: string;
  icon: React.ReactNode;
}

interface DistributionItem {
  label: string;
  count: number;
  percentage: number;
}

type OrderedChoiceInsight = {
  percentage: number;
  averageScore: number;
  maxScore: number;
};

const ORDERED_CHOICE_SCALES = [
  ["poor", "fair", "good", "excellent"],
  ["very poor", "poor", "fair", "good", "excellent"],
  ["terrible", "bad", "okay", "good", "great"],
  ["very bad", "bad", "neutral", "good", "very good"],
  [
    "very dissatisfied",
    "dissatisfied",
    "neutral",
    "satisfied",
    "very satisfied",
  ],
  ["very unlikely", "unlikely", "neutral", "likely", "very likely"],
  ["strongly disagree", "disagree", "neutral", "agree", "strongly agree"],
  ["low", "medium", "high"],
  ["never", "rarely", "sometimes", "often", "always"],
];

const clampPercentage = (value: number) => {
  return Math.max(0, Math.min(100, Math.round(value)));
};

const parseFeedbackChoices = (choices: unknown): string[] => {
  if (Array.isArray(choices)) {
    return choices.map((choice) => String(choice).trim()).filter(Boolean);
  }

  if (typeof choices !== "string") return [];

  return choices
    .split(",")
    .map((choice) => choice.trim())
    .filter(Boolean);
};

const getScalePercentage = (average: number, scaleMax: number) => {
  if (
    !Number.isFinite(average) ||
    !Number.isFinite(scaleMax) ||
    scaleMax <= 0
  ) {
    return 0;
  }

  return clampPercentage((average / scaleMax) * 100);
};

const normalizeChoiceLabel = (choice: string) => {
  return choice
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
};

const getKnownOrderedChoiceScores = (choices: string[]) => {
  const normalizedChoices = choices.map(normalizeChoiceLabel);

  for (const scale of ORDERED_CHOICE_SCALES) {
    const scalePositions = normalizedChoices.map((choice) =>
      scale.indexOf(choice),
    );
    const allChoicesAreKnown = scalePositions.every(
      (position) => position >= 0,
    );
    if (!allChoicesAreKnown) continue;

    const choicesFollowScaleOrder = scalePositions.every((position, index) => {
      if (index === 0) return true;
      return position > scalePositions[index - 1];
    });

    if (choicesFollowScaleOrder) {
      return choices.map((_, index) => index + 1);
    }
  }

  return null;
};

const getOrderedChoiceInsight = (
  items: DistributionItem[],
  choices: string[],
): OrderedChoiceInsight | null => {
  if (choices.length < 2 || items.length === 0) return null;

  const countsByLabel = new Map(items.map((item) => [item.label, item.count]));
  const totalResponses = items.reduce((sum, item) => sum + item.count, 0);
  if (totalResponses === 0) return null;

  const numericChoices = choices.map((choice) => Number(choice));
  const hasNumericScale = numericChoices.every(Number.isFinite);

  if (hasNumericScale) {
    const maxScore = Math.max(...numericChoices);
    if (maxScore <= 0) return null;

    const weightedScore = choices.reduce((sum, choice, index) => {
      return sum + numericChoices[index] * (countsByLabel.get(choice) || 0);
    }, 0);
    const averageScore = weightedScore / totalResponses;

    return {
      averageScore,
      maxScore,
      percentage: getScalePercentage(averageScore, maxScore),
    };
  }

  const orderedChoiceScores = getKnownOrderedChoiceScores(choices);
  if (!orderedChoiceScores) return null;

  const maxScore = orderedChoiceScores.length;
  const weightedScore = choices.reduce((sum, choice, index) => {
    return sum + orderedChoiceScores[index] * (countsByLabel.get(choice) || 0);
  }, 0);
  const averageScore = weightedScore / totalResponses;

  return {
    averageScore,
    maxScore,
    percentage: getScalePercentage(averageScore, maxScore),
  };
};

// chart tooltip
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-bt-blue-300/30 bg-bt-blue-600 px-3 py-2 shadow-xl">
      <p className="text-xs font-medium text-bt-blue-0 mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-sm" style={{ color: entry.color }}>
          {entry.name}: <span className="font-semibold">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

// pie tooltip
function PieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-bt-blue-300/30 bg-bt-blue-600 px-3 py-2 shadow-xl">
      <p className="text-xs text-bt-blue-0">{entry.name}</p>
      <p className="text-sm font-semibold text-white">
        {entry.value}{" "}
        <span className="text-xs font-normal text-bt-blue-100">
          ({((entry.value / entry.payload.total) * 100).toFixed(0)}%)
        </span>
      </p>
    </div>
  );
}

export default function AnalyticsTab({
  registrations,
  eventData,
  audience,
  onAudienceChange,
}: AnalyticsTabProps) {
  const { rows: data, waitlistedAttendees } = useMemo(
    () => getRegistrationView(registrations ?? [], audience),
    [registrations, audience],
  );
  const partners = data.filter((row) => row.isPartner).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-36 lg:w-40">
          <AudienceSelect
            audience={audience}
            onAudienceChange={onAudienceChange}
          />
        </div>
        <div role="status" className="text-right tabular-nums">
          <p className="text-md font-semibold">
            {data.length} {data.length === 1 ? "entry" : "entries"}
          </p>
          {audience === "all" && (
            <p className="text-xs text-bt-blue-100">
              {data.length - partners} attendee
              {data.length - partners === 1 ? "" : "s"} and {partners} partner
              {partners === 1 ? "" : "s"}
            </p>
          )}
          {waitlistedAttendees > 0 && (
            <p className="text-xs text-bt-blue-100">
              {waitlistedAttendees} waitlisted excluded
            </p>
          )}
        </div>
      </div>
      {data.length ? (
        <AnalyticsResults
          data={data}
          eventData={eventData}
          audience={audience}
          excludesWaitlist={waitlistedAttendees > 0}
        />
      ) : (
        <p className="rounded-lg border border-bt-blue-300 bg-bt-blue-500/40 px-4 py-12 text-center text-bt-blue-100">
          {audience === "all"
            ? "No registrations yet."
            : `No ${audience} in this view.`}
        </p>
      )}
    </div>
  );
}

function AnalyticsResults({
  data,
  eventData,
  audience,
  excludesWaitlist,
}: {
  excludesWaitlist: boolean;
  data: Registration[];
  eventData: AnalyticsTabProps["eventData"];
  audience: AudienceProps["audience"];
}) {
  const [timelineMode, setTimelineMode] = useState<"cumulative" | "daily">(
    "cumulative",
  );
  const [expandedFeedbackQuestions, setExpandedFeedbackQuestions] = useState<
    Record<string, boolean>
  >({});

  const toggleFeedbackSourceTruth = (questionKey: string) => {
    setExpandedFeedbackQuestions((current) => ({
      ...current,
      [questionKey]: !current[questionKey],
    }));
  };

  /* ---------------------------------------------------------------- */
  /*  Feedback submissions                                            */
  /* ---------------------------------------------------------------- */
  type FeedbackSubmission = {
    id: string;
    submittedAt: number;
    respondentName?: string;
    respondentEmail?: string;
    responses: Record<string, any>;
  };

  type FeedbackQuestion = {
    questionId: string;
    label: string;
    type: string;
    choices?: string;
    scaleMin?: number;
    scaleMax?: number;
    scaleMinLabel?: string;
    scaleMaxLabel?: string;
    required?: boolean;
  };

  type FeedbackSummary = {
    formType: "attendee" | "partner";
    questions: FeedbackQuestion[];
    submissions: FeedbackSubmission[];
  };

  type LinearScaleFeedbackAnalytics = {
    formType: "attendee" | "partner";
    questionId: string;
    label: string;
    type: "LINEAR_SCALE";
    responseCount: number;
    totalSubmissions: number;
    average: number;
    scaleMin: number;
    scaleMax: number;
    scaleMinLabel?: string;
    scaleMaxLabel?: string;
    distribution: Record<number, number>;
  };

  type ChoiceFeedbackAnalytics = {
    formType: "attendee" | "partner";
    questionId: string;
    label: string;
    type: "MULTIPLE_CHOICE" | "CHECKBOXES";
    responseCount: number;
    totalSubmissions: number;
    choices: string[];
    items: DistributionItem[];
  };

  type WrittenFeedbackAnalytics = {
    formType: "attendee" | "partner";
    questionId: string;
    label: string;
    type: string;
    responseCount: number;
    totalSubmissions: number;
    answers: string[];
  };

  type FeedbackAnalyticsItem =
    | LinearScaleFeedbackAnalytics
    | ChoiceFeedbackAnalytics
    | WrittenFeedbackAnalytics;

  type OverallFeedbackRating = {
    formType: "attendee" | "partner";
    average: number;
    percentage: number;
    count: number;
  };

  type FeedbackResponseBreakdown = {
    formType: "attendee" | "partner";
    count: number;
  };

  const [summaries, setSummaries] = useState<FeedbackSummary[]>([]);
  const feedbackData = useMemo(
    () =>
      summaries.filter(
        ({ formType }) => audience === "all" || audience === `${formType}s`,
      ),
    [summaries, audience],
  );

  useEffect(() => {
    if (!eventData?.id || !eventData?.year) return;

    const loadFeedback = async () => {
      const summaries: FeedbackSummary[] = [];

      for (const formType of ["attendee", "partner"] as const) {
        const questionsKey = `${formType}FeedbackQuestions`;
        const enabledKey = `${formType}FeedbackEnabled`;
        const questions: FeedbackQuestion[] = eventData[questionsKey] || [];
        const enabled = Boolean(eventData[enabledKey]);
        if (!enabled || questions.length === 0) continue;

        try {
          const res = await fetchBackend({
            endpoint: `/events/${eventData.id}/${eventData.year}/feedback/${formType}/submissions`,
            method: "GET",
          });
          if (res && Array.isArray(res.submissions)) {
            summaries.push({
              formType,
              questions,
              submissions: res.submissions,
            });
          }
        } catch {
          // silently skip — user may not have auth or no submissions yet
        }
      }

      setSummaries(summaries);
    };

    loadFeedback();
  }, [eventData]);

  /** Build per-question aggregate data for feedback */
  const feedbackAnalytics = useMemo<FeedbackAnalyticsItem[]>(() => {
    return feedbackData.flatMap(({ formType, questions, submissions }) => {
      if (submissions.length === 0) return [];

      return questions.map((q) => {
        const answers = submissions
          .map((s) => s.responses?.[q.questionId])
          .filter((v) => v != null && v !== "");

        if (q.type === "LINEAR_SCALE") {
          const nums = answers.map(Number).filter(Number.isFinite);
          const avg = nums.length
            ? nums.reduce((a, b) => a + b, 0) / nums.length
            : 0;
          const distribution: Record<number, number> = {};
          nums.forEach((n) => {
            distribution[n] = (distribution[n] || 0) + 1;
          });
          return {
            formType,
            questionId: q.questionId,
            label: q.label,
            type: q.type,
            responseCount: nums.length,
            totalSubmissions: submissions.length,
            average: avg,
            scaleMin: q.scaleMin ?? 1,
            scaleMax: q.scaleMax ?? 5,
            scaleMinLabel: q.scaleMinLabel,
            scaleMaxLabel: q.scaleMaxLabel,
            distribution,
          };
        }

        if (q.type === "MULTIPLE_CHOICE" || q.type === "CHECKBOXES") {
          const counts: Record<string, number> = {};
          const choices = parseFeedbackChoices(
            (q as { choices?: unknown }).choices,
          );
          answers.forEach((a) => {
            const values = Array.isArray(a) ? a : [a];
            values.forEach((v: string) => {
              const key = String(v).trim();
              if (key) counts[key] = (counts[key] || 0) + 1;
            });
          });
          const total = answers.length || 1;
          const items = Object.entries(counts)
            .map(([label, count]) => ({
              label,
              count,
              percentage: Math.round((count / total) * 100),
            }))
            .sort((a, b) => b.count - a.count);
          return {
            formType,
            questionId: q.questionId,
            label: q.label,
            type: q.type,
            responseCount: answers.length,
            totalSubmissions: submissions.length,
            choices,
            items,
          };
        }

        // SHORT_ANSWER / LONG_ANSWER — just show response count + recent samples
        return {
          formType,
          questionId: q.questionId,
          label: q.label,
          type: q.type,
          responseCount: answers.length,
          totalSubmissions: submissions.length,
          answers: answers.map(String),
        };
      });
    });
  }, [feedbackData]);

  /** Extract the overall-rating score per form type (percentage out of 10) */
  const overallRatings = useMemo<OverallFeedbackRating[]>(() => {
    const result: OverallFeedbackRating[] = [];

    for (const { formType, submissions } of feedbackData) {
      const scores = submissions
        .map((s) => s.responses?.[OVERALL_RATING_QUESTION_ID])
        .filter((v) => v != null && v !== "")
        .map(Number)
        .filter(Number.isFinite);

      if (scores.length === 0) continue;

      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      result.push({
        formType,
        average: avg,
        percentage: Math.round((avg / 10) * 100),
        count: scores.length,
      });
    }

    return result;
  }, [feedbackData]);

  const overallRating = useMemo(() => {
    const responseCount = overallRatings.reduce(
      (sum, rating) => sum + rating.count,
      0,
    );
    if (responseCount === 0) return null;

    const average =
      overallRatings.reduce(
        (sum, rating) => sum + rating.average * rating.count,
        0,
      ) / responseCount;
    const formTypes = overallRatings.map((rating) => rating.formType);

    return {
      average,
      percentage: Math.max(0, Math.min(100, Math.round((average / 10) * 100))),
      responseCount,
      formTypes,
    };
  }, [overallRatings]);

  const feedbackResponseBreakdown = useMemo<FeedbackResponseBreakdown[]>(() => {
    return feedbackData
      .map(({ formType, submissions }) => ({
        formType,
        count: submissions.length,
      }))
      .filter(({ count }) => count > 0);
  }, [feedbackData]);

  const feedbackAnalyticsGroups = useMemo(() => {
    const insightQuestions = feedbackAnalytics.filter(
      (q): q is LinearScaleFeedbackAnalytics | ChoiceFeedbackAnalytics =>
        q.questionId !== OVERALL_RATING_QUESTION_ID &&
        q.type !== "SHORT_TEXT" &&
        q.type !== "LONG_TEXT",
    );
    const writtenQuestions = feedbackAnalytics.filter(
      (q): q is WrittenFeedbackAnalytics =>
        q.questionId !== OVERALL_RATING_QUESTION_ID && "answers" in q,
    );
    const writtenResponseCount = writtenQuestions.reduce(
      (sum, question) => sum + question.responseCount,
      0,
    );

    return {
      overallRating,
      responseBreakdown: feedbackResponseBreakdown,
      insightQuestions,
      writtenQuestions,
      writtenResponseCount,
    };
  }, [feedbackAnalytics, feedbackResponseBreakdown, overallRating]);

  // registration status
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach((r) => {
      const status = r.registrationStatus || "unknown";
      counts[status] = (counts[status] || 0) + 1;
    });
    return counts;
  }, [data]);

  const statusCards: StatusCount[] = useMemo(
    () =>
      [
        {
          label: "Registered",
          bar: "bg-bt-blue-100",
          count: statusCounts["registered"] || 0,
          color: "text-bt-blue-100",
          icon: <Users className="w-5 h-5 text-bt-blue-100" />,
        },
        {
          label: "Checked In",
          bar: "bg-bt-green-300",
          count: statusCounts["checkedIn"] || 0,
          color: "text-bt-green-300",
          icon: <UserCheck className="w-5 h-5 text-bt-green-300" />,
        },
        {
          label: "Waitlisted",
          hidden: excludesWaitlist,
          bar: "bg-bt-blue-0",
          count: statusCounts["waitlist"] || 0,
          color: "text-bt-blue-0",
          icon: <Clock className="w-5 h-5 text-bt-blue-0" />,
        },
        {
          label: "Accepted",
          bar: "bg-bt-green-500",
          count: statusCounts.accepted || 0,
          color: "text-bt-green-400",
          icon: <CheckCircle2 className="w-5 h-5 text-bt-green-400" />,
        },
        {
          label: "Accepted Pending",
          hidden: !statusCounts.acceptedPending,
          bar: "bg-bt-blue-200",
          count: statusCounts.acceptedPending || 0,
          color: "text-bt-blue-100",
          icon: <Clock className="h-5 w-5" />,
        },
        {
          label: "Confirmed",
          hidden: !statusCounts.acceptedComplete,
          bar: "bg-bt-green-400",
          count: statusCounts.acceptedComplete || 0,
          color: "text-bt-green-400",
          icon: <CheckCircle2 className="h-5 w-5" />,
        },
        {
          label: "Incomplete",
          bar: "bg-bt-red-200",
          count: statusCounts["incomplete"] || 0,
          color: "text-bt-red-200",
          icon: <AlertTriangle className="w-5 h-5 text-bt-red-200" />,
        },
        {
          label: "Cancelled",
          bar: "bg-bt-red-400",
          count: statusCounts["cancelled"] || 0,
          color: "text-bt-red-300",
          icon: <XCircle className="w-5 h-5 text-bt-red-300" />,
        },
      ].filter((item) => !item.hidden),
    [statusCounts, excludesWaitlist],
  );

  // application status
  const applicationCounts = useMemo(() => {
    if (!eventData?.isApplicationBased || audience === "partners") return null;
    const counts: Record<string, number> = {};
    data.forEach((r) => {
      if (r.isPartner) return;
      const status = r.applicationStatus || "pending";
      counts[status] = (counts[status] || 0) + 1;
    });
    return Object.keys(counts).length ? counts : null;
  }, [data, eventData, audience]);

  // Application-based events check in confirmed attendees. Partners don't apply.
  const checkins = useMemo(() => {
    const confirmedOnly =
      eventData?.isApplicationBased && audience !== "partners";
    const eligible = data.filter((row) => {
      if (audience === "all" && row.isPartner) return false;
      return (
        !confirmedOnly ||
        row.registrationStatus === DBRegistrationStatus.ACCEPTED_COMPLETE ||
        row.registrationStatus === DBRegistrationStatus.CHECKED_IN
      );
    });
    const checkedIn = eligible.filter(
      (row) => row.registrationStatus === DBRegistrationStatus.CHECKED_IN,
    ).length;
    return {
      count: checkedIn,
      total: eligible.length,
      rate: eligible.length
        ? `${((checkedIn / eligible.length) * 100).toFixed(1)}%`
        : "—",
      label:
        audience === "partners"
          ? "partners"
          : confirmedOnly
            ? "confirmed attendees"
            : "attendees",
    };
  }, [data, eventData, audience]);

  const {
    facultyDistribution,
    yearDistribution,
    dietDistribution,
    genderDistribution,
    majorDistribution,
    heardFromDistribution,
  } = useMemo(() => {
    function distribution(
      field: keyof Registration["basicInformation"],
      missing = "Unknown",
    ) {
      const counts = new Map<string, number>();
      let unanswered = 0;
      for (const row of data) {
        const answer = String(row.basicInformation?.[field] ?? "").trim();
        if (!answer) {
          unanswered++;
          continue;
        }
        const values = field === "heardFrom" ? answer.split(",") : [answer];
        for (const value of values) {
          const label = value.trim();
          if (label) counts.set(label, (counts.get(label) ?? 0) + 1);
        }
      }
      // Partner forms often omit student fields entirely.
      if (!counts.size) return [];
      if (unanswered)
        counts.set(missing, (counts.get(missing) ?? 0) + unanswered);
      return Array.from(counts, ([label, count]) => ({
        label,
        count,
        percentage: Math.round((count / data.length) * 100),
      })).sort((a, b) => b.count - a.count);
    }
    return {
      facultyDistribution: distribution("faculty"),
      yearDistribution: distribution("year"),
      dietDistribution: distribution("diet", "None specified"),
      genderDistribution: distribution("gender", "Not specified"),
      majorDistribution: distribution("major"),
      heardFromDistribution: distribution("heardFrom"),
    };
  }, [data]);

  // reg timeline
  const timeline = useMemo(() => {
    const entries = data
      .filter((r) => r.createdAt)
      .map((r) => new Date(r.createdAt!).getTime())
      .sort((a, b) => a - b);

    if (entries.length === 0) return [];

    const dayCounts: Record<string, number> = {};
    entries.forEach((ts) => {
      const day = new Date(ts).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });

    let cumulative = 0;
    return Object.entries(dayCounts).map(([day, count]) => {
      cumulative += count;
      return { day, daily: count, cumulative };
    });
  }, [data]);

  const peakDay = useMemo(() => {
    if (timeline.length === 0) return null;
    return timeline.reduce((max, t) => (t.daily > max.daily ? t : max));
  }, [timeline]);

  const avgDailyRegistrations = useMemo(() => {
    if (timeline.length === 0) return 0;
    const total = timeline.reduce((sum, t) => sum + t.daily, 0);
    return (total / timeline.length).toFixed(1);
  }, [timeline]);

  const questionDistributions = useMemo(() => {
    const questions = [
      ...(audience === "partners"
        ? []
        : (eventData?.registrationQuestions ?? [])),
      ...(audience === "attendees"
        ? []
        : (eventData?.partnerRegistrationQuestions ?? [])),
    ];
    return questions
      .filter(
        (q: any) =>
          q.type === "select" ||
          q.type === "checkbox" ||
          q.type === "workshop" ||
          q.choices,
      )
      .map((q: any) => {
        const counts: Record<string, number> = {};
        const isPartnerQuestion =
          eventData.partnerRegistrationQuestions?.includes(q);
        const respondents = data.filter(
          (row) => Boolean(row.isPartner) === Boolean(isPartnerQuestion),
        );
        respondents.forEach((r) => {
          const response = r.dynamicResponses?.[q.questionId];
          if (response) {
            const values = String(response)
              .split(",")
              .map((v) => v.trim());
            values.forEach((v) => {
              if (v) counts[v] = (counts[v] || 0) + 1;
            });
          }
        });
        const total = respondents.length || 1;
        return {
          question:
            audience === "all" && isPartnerQuestion
              ? `${q.label} (Partners)`
              : q.label,
          items: Object.entries(counts)
            .map(([label, count]) => ({
              label,
              count,
              percentage: Math.round((count / total) * 100),
            }))
            .sort((a, b) => b.count - a.count),
        };
      })
      .filter((d: any) => d.items.length > 0);
  }, [data, eventData, audience]);

  const HorizontalBar = ({
    items,
    maxItems = 10,
  }: {
    items: DistributionItem[];
    maxItems?: number;
  }) => {
    const displayItems = items.slice(0, maxItems);
    const maxCount = Math.max(...displayItems.map((i) => i.count), 1);
    return (
      <div className="space-y-1.5 md:space-y-2">
        {displayItems.map((item) => (
          <div key={item.label} className="flex items-center gap-2 md:gap-3">
            <span className="w-1/3 shrink-0 break-words text-xs text-bt-blue-0">
              {item.label}
            </span>
            <div className="flex-1 h-5 md:h-6 bg-bt-blue-500/30 rounded overflow-hidden">
              <div
                className="h-full bg-bt-green-400/60 rounded transition-all duration-500"
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              />
            </div>
            <span className="w-[5.5rem] shrink-0 text-right text-xs font-medium tabular-nums">
              {item.count}{" "}
              <span className="text-bt-blue-100 text-xs">
                ({item.percentage}%)
              </span>
            </span>
          </div>
        ))}
        {items.length > maxItems && (
          <p className="text-xs text-bt-blue-100 text-center mt-2">
            +{items.length - maxItems} more
          </p>
        )}
      </div>
    );
  };

  const other =
    data.length - statusCards.reduce((sum, item) => sum + item.count, 0);
  const cards = other
    ? [
        ...statusCards,
        {
          label: "Other",
          count: other,
          color: "text-bt-blue-0",
          bar: "bg-bt-blue-200",
          icon: null,
        },
      ]
    : statusCards;

  return (
    <div className="space-y-4">
      <Card className="border-bt-blue-300 bg-bt-blue-500/40">
        <CardHeader className="p-4 pb-0 sm:p-5 sm:pb-0">
          <CardTitle className="flex items-center gap-2 text-md">
            <TrendingUp className="h-5 w-5 text-bt-green-300" />
            Registration Status
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          <div className="grid grid-cols-3 gap-x-2 gap-y-4 xl:grid-flow-col xl:auto-cols-fr xl:grid-cols-none">
            {cards.map((item) => (
              <div key={item.label} className="flex flex-col items-start gap-1">
                <div
                  className={`flex items-center gap-2 text-lg font-bold leading-tight tabular-nums sm:text-xl ${item.color}`}
                >
                  <span className="hidden sm:block">{item.icon}</span>
                  {item.count}
                </div>
                <p className="text-xs font-medium text-bt-blue-0">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
          <div
            aria-hidden
            className="mt-5 flex h-2 overflow-hidden rounded-full"
          >
            {cards
              .filter((item) => item.count > 0)
              .map((item) => (
                <div
                  key={item.label}
                  className={item.bar}
                  style={{ width: `${(item.count / data.length) * 100}%` }}
                  title={`${item.label} (${item.count})`}
                />
              ))}
          </div>
        </CardContent>
      </Card>

      <EventMetrics
        items={[
          {
            label:
              audience === "all" ? "Attendee check-in rate" : "Check-in rate",
            value: checkins.rate,
            detail: `${checkins.count} of ${checkins.total} ${checkins.label}`,
          },
          audience !== "partners" &&
            eventData?.capac > 0 && {
              label: "Event capacity",
              value: eventData.capac,
            },
          !!peakDay && {
            label: "Peak day",
            value: peakDay.day,
            detail: `${peakDay.daily} ${peakDay.daily === 1 ? "entry" : "entries"}`,
          },
          timeline.length > 1 && {
            label: "Daily average",
            value: avgDailyRegistrations,
            detail: `Across ${timeline.length} active days`,
          },
        ]}
      />

      {/* application status */}
      {applicationCounts && (
        <Card className="border-bt-blue-300 bg-bt-blue-500/40">
          <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
            <CardTitle className="text-md flex items-center gap-2 leading-tight">
              <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-bt-green-300" />
              Application Status
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
            <div className="grid grid-cols-3 gap-x-2 gap-y-4 xl:grid-flow-col xl:auto-cols-fr xl:grid-cols-none">
              {Object.entries(applicationCounts)
                .sort(([, a], [, b]) => b - a)
                .map(([status, count]) => (
                  <div key={status} className="space-y-1">
                    <p className="text-lg font-bold leading-tight tabular-nums sm:text-xl">
                      {count}
                    </p>
                    <p className="text-xs font-medium capitalize text-bt-blue-0">
                      {status}
                    </p>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* registration timeline */}
      {timeline.length > 1 && (
        <Card className="border-bt-blue-300 bg-bt-blue-500/40">
          <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-md flex items-center gap-2 leading-tight">
                <BarChart3 className="w-4 h-4 md:w-5 md:h-5 text-bt-green-300" />
                Registration Timeline
              </CardTitle>
              <div className="flex rounded-lg border border-bt-blue-300 bg-bt-blue-500 p-1">
                <button
                  aria-pressed={timelineMode === "cumulative"}
                  onClick={() => setTimelineMode("cumulative")}
                  className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${
                    timelineMode === "cumulative"
                      ? "bg-bt-green-400 text-bt-blue-700"
                      : "text-bt-blue-100 hover:text-white"
                  }`}
                >
                  Cumulative
                </button>
                <button
                  aria-pressed={timelineMode === "daily"}
                  onClick={() => setTimelineMode("daily")}
                  className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${
                    timelineMode === "daily"
                      ? "bg-bt-green-400 text-bt-blue-700"
                      : "text-bt-blue-100 hover:text-white"
                  }`}
                >
                  Daily
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
            <div className="w-full h-[200px] md:h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                {timelineMode === "cumulative" ? (
                  <AreaChart
                    data={timeline}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="cumulativeGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#75D450"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="95%"
                          stopColor="#75D450"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#3B4866"
                      strokeOpacity={0.3}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 10, fill: "#7282A8" }}
                      tickLine={false}
                      axisLine={{ stroke: "#3B4866", strokeOpacity: 0.3 }}
                      interval={
                        timeline.length <= 10
                          ? 0
                          : Math.floor(timeline.length / 5)
                      }
                      angle={timeline.length > 14 ? -45 : 0}
                      textAnchor={timeline.length > 14 ? "end" : "middle"}
                      height={timeline.length > 14 ? 50 : 30}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#7282A8" }}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="cumulative"
                      name="Total"
                      stroke="#75D450"
                      strokeWidth={2}
                      fill="url(#cumulativeGradient)"
                      dot={{
                        fill: "#75D450",
                        strokeWidth: 0,
                        r: timeline.length > 30 ? 0 : 3,
                      }}
                      activeDot={{
                        r: 5,
                        fill: "#75D450",
                        stroke: "#0D172C",
                        strokeWidth: 2,
                      }}
                    />
                  </AreaChart>
                ) : (
                  <BarChart
                    data={timeline}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#3B4866"
                      strokeOpacity={0.3}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 10, fill: "#7282A8" }}
                      tickLine={false}
                      axisLine={{ stroke: "#3B4866", strokeOpacity: 0.3 }}
                      interval={
                        timeline.length <= 10
                          ? 0
                          : Math.floor(timeline.length / 5)
                      }
                      angle={timeline.length > 14 ? -45 : 0}
                      textAnchor={timeline.length > 14 ? "end" : "middle"}
                      height={timeline.length > 14 ? 50 : 30}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#7282A8" }}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar
                      dataKey="daily"
                      name="New"
                      fill="#75D450"
                      radius={[3, 3, 0, 0]}
                      maxBarSize={40}
                      fillOpacity={0.8}
                    />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* gender + heard from */}
      {(genderDistribution.length > 0 || heardFromDistribution.length > 0) && (
        <div className="grid grid-cols-1 gap-4 empty:hidden lg:grid-cols-2 [&>*:only-child]:col-span-full">
          {/* gender */}
          {genderDistribution.length > 0 && (
            <Card className="border-bt-blue-300 bg-bt-blue-500/40">
              <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
                <CardTitle className="text-md flex items-center gap-2 leading-tight">
                  <UserCircle className="w-4 h-4 md:w-5 md:h-5 text-bt-green-300" />
                  Gender
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
                <div className="w-full h-[200px] md:h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={genderDistribution.map((d) => ({
                          ...d,
                          name: d.label,
                          value: d.count,
                          total: data.length,
                        }))}
                        cx="50%"
                        cy="50%"
                        innerRadius="45%"
                        outerRadius="75%"
                        paddingAngle={2}
                        dataKey="value"
                        stroke="none"
                      >
                        {genderDistribution.map((_, idx) => (
                          <Cell
                            key={idx}
                            fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<PieTooltip />} />
                      <Legend
                        iconSize={8}
                        formatter={(value: string) => (
                          <span className="text-xs text-bt-blue-100">
                            {value}
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {/* heard from */}
          {heardFromDistribution.length > 0 && (
            <Card className="border-bt-blue-300 bg-bt-blue-500/40">
              <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
                <CardTitle className="text-md flex items-center gap-2 leading-tight">
                  <Megaphone className="w-4 h-4 md:w-5 md:h-5 text-bt-green-300" />
                  How Did They Hear About Us?
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
                <HorizontalBar items={heardFromDistribution} />
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* demographics */}
      <div className="grid grid-cols-1 gap-4 empty:hidden lg:grid-cols-2 [&>*:only-child]:col-span-full">
        {/* faculty */}
        {facultyDistribution.length > 0 && (
          <Card className="border-bt-blue-300 bg-bt-blue-500/40">
            <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
              <CardTitle className="text-md flex items-center gap-2 leading-tight">
                <GraduationCap className="w-4 h-4 md:w-5 md:h-5 text-bt-green-300" />
                Faculty
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
              <HorizontalBar items={facultyDistribution} />
            </CardContent>
          </Card>
        )}

        {/* year */}
        {yearDistribution.length > 0 && (
          <Card className="border-bt-blue-300 bg-bt-blue-500/40">
            <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
              <CardTitle className="text-md flex items-center gap-2 leading-tight">
                <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-bt-green-300" />
                Year Level
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
              <HorizontalBar items={yearDistribution} />
            </CardContent>
          </Card>
        )}

        {/* major */}
        {majorDistribution.length > 0 && (
          <Card className="border-bt-blue-300 bg-bt-blue-500/40">
            <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
              <CardTitle className="text-md flex items-center gap-2 leading-tight">
                <GraduationCap className="w-4 h-4 md:w-5 md:h-5 text-bt-green-300" />
                Major
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
              <HorizontalBar items={majorDistribution} maxItems={12} />
            </CardContent>
          </Card>
        )}

        {/* diet */}
        {dietDistribution.length > 0 && (
          <Card className="border-bt-blue-300 bg-bt-blue-500/40">
            <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
              <CardTitle className="text-md flex items-center gap-2 leading-tight">
                <Utensils className="w-4 h-4 md:w-5 md:h-5 text-bt-green-300" />
                Dietary Restrictions
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
              <HorizontalBar items={dietDistribution} />
            </CardContent>
          </Card>
        )}

        {/* custom questions */}
        {questionDistributions.map((dist: any, idx: number) => (
          <Card key={idx} className="border-bt-blue-300 bg-bt-blue-500/40">
            <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
              <CardTitle className="text-md break-words leading-tight">
                {dist.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
              <HorizontalBar items={dist.items} />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ─── feedback results ─── */}
      {feedbackAnalytics.length > 0 && (
        <>
          <div className="flex items-center gap-3 mt-2">
            <MessageSquareText className="w-5 h-5 text-bt-green-300" />
            <h3 className="text-lg md:text-xl font-semibold">
              Feedback Results
            </h3>
          </div>

          {feedbackAnalyticsGroups.overallRating && (
            <Card className="border-bt-blue-300 bg-bt-blue-500/40">
              <CardContent className="p-4 sm:p-5">
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="mb-3 flex items-center gap-3">
                      <div className="text-bt-green-300">
                        <Star className="h-6 w-6 text-bt-green-300" />
                      </div>
                      <p className="text-base font-semibold uppercase tracking-wide text-bt-green-300 md:text-lg">
                        Overall Event Rating
                      </p>
                    </div>
                    <p className="max-w-2xl text-base text-bt-blue-100">
                      Based on{" "}
                      <span className="font-semibold text-white">
                        {feedbackAnalyticsGroups.overallRating.responseCount}
                      </span>{" "}
                      {feedbackAnalyticsGroups.overallRating.formTypes
                        .length === 1
                        ? `${feedbackAnalyticsGroups.overallRating.formTypes[0]} `
                        : ""}
                      response
                      {feedbackAnalyticsGroups.overallRating.responseCount !== 1
                        ? "s"
                        : ""}
                      .
                    </p>
                    {feedbackAnalyticsGroups.responseBreakdown.length > 1 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {feedbackAnalyticsGroups.responseBreakdown.map(
                          ({ formType, count }) => (
                            <div
                              key={formType}
                              className="rounded-full border border-bt-green-300/25 bg-bt-green-400/10 px-3 py-1 text-xs capitalize text-bt-blue-0"
                            >
                              <span className="font-semibold text-white">
                                {count}
                              </span>{" "}
                              {formType}
                            </div>
                          ),
                        )}
                      </div>
                    )}
                  </div>

                  <div className="md:text-right">
                    <p className="text-xs font-semibold uppercase tracking-wide text-bt-green-200">
                      Event score
                    </p>
                    <p className="mt-1 text-xl font-bold leading-none text-bt-green-300">
                      {feedbackAnalyticsGroups.overallRating.percentage}%
                    </p>
                  </div>
                </div>

                <div className="mt-6 h-4 overflow-hidden rounded-full bg-bt-blue-600/70">
                  <div
                    className="h-full rounded-full bg-bt-green-400 transition-all duration-500"
                    style={{
                      width: `${feedbackAnalyticsGroups.overallRating.percentage}%`,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* insight question cards */}
          {feedbackAnalyticsGroups.insightQuestions.length > 0 && (
            <div className="grid grid-cols-1 gap-4 empty:hidden lg:grid-cols-2 [&>*:only-child]:col-span-full">
              {feedbackAnalyticsGroups.insightQuestions.map((q) => {
                const tag = q.formType === "partner" ? " (Partner)" : "";

                if (q.type === "LINEAR_SCALE") {
                  const percentage = getScalePercentage(q.average, q.scaleMax);
                  const questionKey = `${q.formType}-${q.questionId}`;
                  const sourceTruthExpanded =
                    expandedFeedbackQuestions[questionKey] || false;
                  const sourceTruthItems: DistributionItem[] = [];
                  for (let value = q.scaleMin; value <= q.scaleMax; value++) {
                    const count = q.distribution[value] || 0;
                    sourceTruthItems.push({
                      label: String(value),
                      count,
                      percentage: Math.round(
                        (count / (q.responseCount || 1)) * 100,
                      ),
                    });
                  }

                  return (
                    <Card
                      key={questionKey}
                      className="border-bt-blue-300 bg-bt-blue-500/40"
                    >
                      <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
                        <CardTitle className="text-sm md:text-base">
                          {q.label}
                          {tag}
                        </CardTitle>
                        <p className="text-xs text-bt-blue-200">
                          {q.responseCount} response
                          {q.responseCount !== 1 && "s"}
                        </p>
                      </CardHeader>
                      <CardContent className="space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <p className="text-3xl font-bold leading-none text-bt-green-300">
                              {percentage}%
                            </p>
                            <p className="mt-1 text-xs font-semibold text-bt-blue-100">
                              Satisfaction score
                            </p>
                          </div>
                          <p className="text-right text-xs text-bt-blue-200">
                            avg{" "}
                            <span className="font-semibold text-white">
                              {q.average.toFixed(1)}
                            </span>{" "}
                            / {q.scaleMax}
                          </p>
                        </div>

                        <div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-bt-blue-600/60">
                            <div
                              className="h-full rounded-full bg-bt-green-400 transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          {(q.scaleMinLabel || q.scaleMaxLabel) && (
                            <div className="mt-1 flex justify-between text-xs text-bt-blue-100">
                              <span>{q.scaleMinLabel || q.scaleMin}</span>
                              <span>{q.scaleMaxLabel || q.scaleMax}</span>
                            </div>
                          )}
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 w-full justify-between border-bt-blue-300/30 bg-bt-blue-600/30 px-3 text-sm text-bt-blue-0 hover:bg-bt-blue-600/60"
                          aria-expanded={sourceTruthExpanded}
                          onClick={() => toggleFeedbackSourceTruth(questionKey)}
                        >
                          <span className="flex items-center gap-2">
                            <BarChart3 className="h-4 w-4 text-bt-green-300" />
                            Source of truth
                          </span>
                          {sourceTruthExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>

                        {sourceTruthExpanded && (
                          <div className="rounded-lg border border-bt-blue-300/20 bg-bt-blue-600/25 p-3">
                            <div className="mb-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-bt-blue-100">
                                Raw distribution
                              </p>
                              <p className="text-xs text-bt-blue-100">
                                Counts for each selected scale value.
                              </p>
                            </div>
                            <HorizontalBar
                              items={sourceTruthItems}
                              maxItems={sourceTruthItems.length}
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                }

                if (q.type === "MULTIPLE_CHOICE") {
                  const orderedInsight = getOrderedChoiceInsight(
                    q.items,
                    q.choices,
                  );
                  const topItem = q.items[0];
                  const questionKey = `${q.formType}-${q.questionId}`;
                  const sourceTruthExpanded =
                    expandedFeedbackQuestions[questionKey] || false;

                  return (
                    <Card
                      key={questionKey}
                      className="border-bt-blue-300 bg-bt-blue-500/40"
                    >
                      <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
                        <CardTitle className="text-sm md:text-base">
                          {q.label}
                          {tag}
                        </CardTitle>
                        <p className="text-xs text-bt-blue-200">
                          {q.responseCount} response
                          {q.responseCount !== 1 && "s"}
                        </p>
                      </CardHeader>
                      <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
                        {orderedInsight ? (
                          <div className="space-y-4">
                            <div className="flex items-end justify-between gap-4">
                              <div>
                                <p className="text-3xl font-bold leading-none text-bt-green-300">
                                  {orderedInsight.percentage}%
                                </p>
                                <p className="mt-1 text-xs font-semibold text-bt-blue-100">
                                  Satisfaction score
                                </p>
                              </div>
                              <p className="text-right text-xs text-bt-blue-200">
                                avg{" "}
                                <span className="font-semibold text-white">
                                  {orderedInsight.averageScore.toFixed(1)}
                                </span>{" "}
                                / {orderedInsight.maxScore}
                              </p>
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-bt-blue-600/60">
                              <div
                                className="h-full rounded-full bg-bt-green-400 transition-all duration-500"
                                style={{
                                  width: `${orderedInsight.percentage}%`,
                                }}
                              />
                            </div>
                          </div>
                        ) : topItem ? (
                          <div className="space-y-3">
                            <p className="text-xs font-medium uppercase tracking-wide text-bt-blue-200">
                              Top answer
                            </p>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                              <p className="text-lg font-semibold leading-tight text-white md:text-xl">
                                {topItem.label}
                              </p>
                              <p className="shrink-0 text-sm text-bt-blue-100">
                                <span className="text-xl font-bold text-bt-green-300 md:text-2xl">
                                  {topItem.percentage}%
                                </span>{" "}
                                selected
                              </p>
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-bt-blue-600/60">
                              <div
                                className="h-full rounded-full bg-bt-green-400 transition-all duration-500"
                                style={{ width: `${topItem.percentage}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-bt-blue-100">
                            No answers submitted for this question.
                          </p>
                        )}

                        <div className="mt-4 space-y-3">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 w-full justify-between border-bt-blue-300/30 bg-bt-blue-600/30 px-3 text-sm text-bt-blue-0 hover:bg-bt-blue-600/60"
                            aria-expanded={sourceTruthExpanded}
                            onClick={() =>
                              toggleFeedbackSourceTruth(questionKey)
                            }
                          >
                            <span className="flex items-center gap-2">
                              <BarChart3 className="h-4 w-4 text-bt-green-300" />
                              Source of truth
                            </span>
                            {sourceTruthExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </Button>

                          {sourceTruthExpanded && (
                            <div className="rounded-lg border border-bt-blue-300/20 bg-bt-blue-600/25 p-3">
                              <div className="mb-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-bt-blue-100">
                                  Raw distribution
                                </p>
                                <p className="text-xs text-bt-blue-100">
                                  Counts for each submitted answer.
                                </p>
                              </div>
                              {q.items.length > 0 ? (
                                <HorizontalBar
                                  items={q.items}
                                  maxItems={q.items.length}
                                />
                              ) : (
                                <p className="text-sm text-bt-blue-100">
                                  No answers submitted for this question.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                }

                if (q.type === "CHECKBOXES") {
                  const questionKey = `${q.formType}-${q.questionId}`;
                  const sourceTruthExpanded =
                    expandedFeedbackQuestions[questionKey] || false;
                  const topCheckboxItems = q.items.slice(0, 2);

                  return (
                    <Card
                      key={questionKey}
                      className="border-bt-blue-300 bg-bt-blue-500/40"
                    >
                      <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
                        <CardTitle className="text-sm md:text-base">
                          {q.label}
                          {tag}
                        </CardTitle>
                        <p className="text-xs text-bt-blue-200">
                          {q.responseCount} response
                          {q.responseCount !== 1 && "s"}
                        </p>
                      </CardHeader>
                      <CardContent className="space-y-3 px-4 pb-4 sm:px-5 sm:pb-5">
                        {q.items.length > 0 ? (
                          <div className="space-y-3">
                            <p className="text-xs font-medium uppercase tracking-wide text-bt-blue-200">
                              Top selected responses
                            </p>
                            {topCheckboxItems.map((item) => (
                              <div key={item.label} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-3 text-sm">
                                  <span className="min-w-0 truncate text-bt-blue-0">
                                    {item.label}
                                  </span>
                                  <span className="shrink-0 font-semibold text-bt-green-300">
                                    {item.percentage}%
                                  </span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-bt-blue-600/60">
                                  <div
                                    className="h-full rounded-full bg-bt-green-400 transition-all duration-500"
                                    style={{ width: `${item.percentage}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                            {q.items.length > topCheckboxItems.length && (
                              <p className="text-xs text-bt-blue-100">
                                +{q.items.length - topCheckboxItems.length} more
                                option
                                {q.items.length - topCheckboxItems.length !== 1
                                  ? "s"
                                  : ""}{" "}
                                in source of truth
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-bt-blue-100">
                            No options selected for this question.
                          </p>
                        )}

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 w-full justify-between border-bt-blue-300/30 bg-bt-blue-600/30 px-3 text-sm text-bt-blue-0 hover:bg-bt-blue-600/60"
                          aria-expanded={sourceTruthExpanded}
                          onClick={() => toggleFeedbackSourceTruth(questionKey)}
                        >
                          <span className="flex items-center gap-2">
                            <BarChart3 className="h-4 w-4 text-bt-green-300" />
                            Source of truth
                          </span>
                          {sourceTruthExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>

                        {sourceTruthExpanded && (
                          <div className="rounded-lg border border-bt-blue-300/20 bg-bt-blue-600/25 p-3">
                            <div className="mb-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-bt-blue-100">
                                Raw distribution
                              </p>
                              <p className="text-xs text-bt-blue-100">
                                Counts for every selected checkbox option.
                              </p>
                            </div>
                            {q.items.length > 0 ? (
                              <HorizontalBar
                                items={q.items}
                                maxItems={q.items.length}
                              />
                            ) : (
                              <p className="text-sm text-bt-blue-100">
                                No options selected for this question.
                              </p>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                }

                return null;
              })}
            </div>
          )}

          {feedbackAnalyticsGroups.writtenQuestions.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquareText className="h-4 w-4 text-bt-green-300" />
                  <h4 className="text-base font-semibold text-white">
                    Written Responses
                  </h4>
                </div>
                <p className="text-xs text-bt-blue-200">
                  {feedbackAnalyticsGroups.writtenResponseCount} written
                  response
                  {feedbackAnalyticsGroups.writtenResponseCount !== 1
                    ? "s"
                    : ""}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {feedbackAnalyticsGroups.writtenQuestions.map((q) => {
                  const tag = q.formType === "partner" ? " (Partner)" : "";

                  return (
                    <Card
                      key={`${q.formType}-${q.questionId}`}
                      className="border-bt-blue-300 bg-bt-blue-500/40"
                    >
                      <CardHeader className="p-4 pb-3 sm:p-5 sm:pb-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <CardTitle className="text-sm md:text-base">
                            {q.label}
                            {tag}
                          </CardTitle>
                          <div className="shrink-0 rounded-full border border-bt-green-300/25 bg-bt-green-400/10 px-3 py-1 text-xs text-bt-blue-0">
                            <span className="font-semibold text-white">
                              {q.responseCount}
                            </span>{" "}
                            response{q.responseCount !== 1 && "s"}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
                        {q.answers.length > 0 ? (
                          <div className="space-y-2">
                            <div className="max-h-[184px] space-y-2 overflow-y-auto pr-2">
                              {q.answers.map((answer, i) => (
                                <div
                                  key={`${q.questionId}-${i}`}
                                  className="rounded-lg border border-bt-blue-300/15 bg-bt-blue-600/35 p-3 text-sm leading-relaxed text-bt-blue-0"
                                >
                                  &ldquo;{answer}&rdquo;
                                </div>
                              ))}
                            </div>
                            {q.answers.length > 3 && (
                              <p className="text-xs text-bt-blue-100">
                                Scroll to view {q.answers.length - 3} more
                                response{q.answers.length - 3 !== 1 && "s"}.
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-bt-blue-100">
                            No written responses submitted for this question.
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
