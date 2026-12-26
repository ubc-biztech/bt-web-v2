import BluePrintLayout from "../BluePrintLayout";
import OpenTours from "../components/OpenTours";
import { BLUEPRINT_2027_PATH } from "../constants";
import { useBookedTours } from "../queries/tours";

export default function BluePrintOpenTours2027() {
  const bookedTours = useBookedTours();

  return (
    <BluePrintLayout
      title="Office tours"
      description="Takeoff (Day 2), Fri, Jan 29."
      backLink={{ href: `${BLUEPRINT_2027_PATH}/tours`, label: "Your tours" }}
    >
      {bookedTours && <OpenTours bookedTours={bookedTours} />}
    </BluePrintLayout>
  );
}
