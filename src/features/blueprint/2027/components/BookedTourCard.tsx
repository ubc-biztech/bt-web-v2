import Image from "next/image";
import { Clock, MapPin } from "lucide-react";
import type { Tour } from "../data/tours";
import { formatTourTime } from "../tourTime";
import CompanyLogo from "./CompanyLogo";

export default function BookedTourCard({
  tour,
  label,
}: {
  tour: Tour;
  label: string;
}) {
  return (
    <article className="relative isolate flex flex-col gap-3.5 overflow-hidden rounded-[20px] bg-[#03040a] p-5 text-white">
      <Image
        src="/assets/2027/blueprint/tour-card-background.jpg"
        alt=""
        fill
        sizes="448px"
        className="-z-10 object-cover"
      />
      <div className="flex items-center gap-3">
        <CompanyLogo
          company={tour.company}
          logo={tour.logo}
          className="size-12 rounded-xl bg-white"
        />
        <div>
          <p className="text-[12px] font-medium text-bp-accent-soft">{label}</p>
          <h2 className="text-md font-semibold leading-tight tracking-[-0.02em]">
            {tour.company}
          </h2>
        </div>
      </div>
      <p className="text-md font-semibold leading-tight tracking-[-0.02em]">
        {tour.ename}
      </p>
      <ul className="flex flex-col gap-2 text-xs leading-[1.45]">
        <li className="flex items-center gap-2">
          <Clock size={16} />
          Fri, Jan 29, {formatTourTime(tour)}
        </li>
        <li className="flex items-center gap-2">
          <MapPin size={16} />
          {tour.elocation}
        </li>
      </ul>
    </article>
  );
}
