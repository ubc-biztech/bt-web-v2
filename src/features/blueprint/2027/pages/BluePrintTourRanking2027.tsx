import Image from "next/image";
import Link from "next/link";
import { Reorder } from "framer-motion";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import BluePrintLayout from "../BluePrintLayout";
import BluePrintButton from "../components/BluePrintButton";
import RankingRow from "../components/RankingRow";
import SortableRankingRow from "../components/SortableRankingRow";
import {
  BLUEPRINT_2027_PATH,
  MAX_RANKED_TOURS,
  RANK_ORDINALS,
} from "../constants";
import {
  useSaveTourRanking,
  useSubmitTourRanking,
  useSubmittedTourRanking,
  useTourRanking,
  useTours,
} from "../queries/tours";

const toursPath = `${BLUEPRINT_2027_PATH}/tours`;
const backLink = { href: toursPath, label: "Office tours" };

const rules = [
  "We aim to give you one of your top 3.",
  "Tours are at company offices downtown and at UBC. Each lists its address.",
  "Round 2 opens with results on Jan 15: leftover spots, first come, first served.",
];

export default function BluePrintTourRanking2027() {
  const { data: tours = [] } = useTours();
  const { data: ranking = [] } = useTourRanking();
  const { data: submittedRanking = [] } = useSubmittedTourRanking();
  const { mutate: saveRanking } = useSaveTourRanking();
  const { mutate: submitRanking, isSuccess } = useSubmitTourRanking();

  const rankedTours = ranking.flatMap(
    (id) => tours.find((tour) => tour.id === id) ?? [],
  );
  const remaining = MAX_RANKED_TOURS - ranking.length;
  const submitted =
    remaining === 0 && ranking.join() === submittedRanking.join();

  const moveTour = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= ranking.length) return;
    const next = [...ranking];
    [next[index], next[target]] = [next[target], next[index]];
    saveRanking(next);
  };

  if (isSuccess) {
    return (
      <BluePrintLayout
        narrow
        title="Tour rankings submitted!"
        backLink={backLink}
        hideTitle
      >
        <div className="mt-5 text-center">
          <div className="mx-auto h-[209px] w-[204px] overflow-hidden">
            <Image
              src="/assets/2027/blueprint/bizbot-celebrate.png"
              alt=""
              width={204}
              height={235}
              priority
            />
          </div>
          <h1 className="mt-2 text-xl font-semibold leading-[1.1] tracking-[-0.03em]">
            Tour rankings submitted!
          </h1>
          <p className="mt-2 text-xs leading-[1.45] text-bp-muted">
            Nice. Results come out Jan 15, and leftover spots open the same day.
          </p>
        </div>
        <h2 className="mt-5 text-xs text-bp-muted">YOUR PICKS</h2>
        <ol className="mt-5 flex flex-col gap-2.5">
          {rankedTours.map((tour, index) => (
            <li key={tour.id}>
              <RankingRow tour={tour} rank={index + 1} />
            </li>
          ))}
        </ol>
        <BluePrintButton asChild className="mt-5 w-full">
          <Link href={toursPath}>
            Done
            <ArrowUpRight size={16} />
          </Link>
        </BluePrintButton>
        <p className="mt-2 text-center text-[12px] text-bp-subtle">
          You can still edit until Jan 14, 11:59 PM.
        </p>
      </BluePrintLayout>
    );
  }

  return (
    <BluePrintLayout
      narrow
      title="Your ranking"
      description="Drag to reorder. #1 is the tour you want most."
      backLink={backLink}
    >
      <Reorder.Group
        as="ol"
        axis="y"
        values={ranking}
        onReorder={saveRanking}
        className="mt-5 flex flex-col gap-2.5"
      >
        {rankedTours.map((tour, index) => (
          <SortableRankingRow
            key={tour.id}
            tour={tour}
            rank={index + 1}
            onMove={(offset) => moveTour(index, offset)}
          />
        ))}
        {RANK_ORDINALS.slice(ranking.length).map((ordinal, index) => (
          <li key={ordinal}>
            <Link
              href={toursPath}
              className="flex items-center gap-3 rounded-[13px] border border-dashed border-bp-accent bg-bp-subtle/5 px-3 py-4"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-dashed border-bp-border-strong text-sm font-semibold text-bp-subtle">
                {ranking.length + index + 1}
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
                  Add your {ordinal} tour
                </span>
                <span className="mt-0.5 block text-xs leading-[1.45] text-bp-muted">
                  Rank {MAX_RANKED_TOURS} tours to submit
                </span>
              </span>
              <Plus size={20} className="text-bp-accent" />
            </Link>
          </li>
        ))}
      </Reorder.Group>
      <ul className="mt-5 flex flex-col gap-2.5 rounded-[13px] border border-bp-border p-3.5 text-xs leading-[1.45] text-bp-muted">
        {rules.map((rule) => (
          <li key={rule} className="flex gap-2">
            <Check size={16} className="mt-0.5 shrink-0 text-bp-success" />
            {rule}
          </li>
        ))}
      </ul>
      <BluePrintButton
        disabled={remaining > 0 || submitted}
        onClick={() =>
          submitRanking(ranking, { onSuccess: () => window.scrollTo(0, 0) })
        }
        className="mt-5 w-full"
      >
        {submitted ? "Ranking submitted" : "Submit ranking"}
        <ArrowUpRight size={16} />
      </BluePrintButton>
      <p className="mt-2 text-center text-[12px] text-bp-subtle">
        {remaining > 0 &&
          `Add ${remaining} more ${remaining === 1 ? "tour" : "tours"} to submit. `}
        You can edit until Jan 14, 11:59 PM.
      </p>
    </BluePrintLayout>
  );
}
