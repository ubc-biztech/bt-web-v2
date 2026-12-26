import { Clock, MapPin, Users } from "lucide-react";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Tour } from "../data/tours";
import { formatTourTime } from "../tourTime";
import CompanyLogo from "./CompanyLogo";

export default function TourDetails({
  tour,
  spots,
}: {
  tour: Tour;
  spots: string;
}) {
  const details = [
    { icon: Clock, text: `Fri, Jan 29, ${formatTourTime(tour)}` },
    { icon: MapPin, text: tour.elocation },
    { icon: Users, text: spots },
  ];

  return (
    <>
      <div className="flex items-center gap-3">
        <CompanyLogo company={tour.company} logo={tour.logo} />
        <div>
          <p className="text-xs font-semibold text-bp-muted">{tour.company}</p>
          <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
            {tour.ename}
          </DialogTitle>
        </div>
      </div>
      <ul className="flex flex-col gap-1.5 text-xs">
        {details.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2">
            <Icon size={16} className="text-bp-muted" />
            {text}
          </li>
        ))}
      </ul>
      <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
        {tour.description}
      </DialogDescription>
    </>
  );
}
