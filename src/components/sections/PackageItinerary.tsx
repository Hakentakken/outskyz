"use client";

import { Check, X } from "lucide-react";

interface ItineraryItem {
  day: string;
  title: string;
  description: string;
}

interface Props {
  itinerary: ItineraryItem[];
  includes: string[];
  excludes: string[];
}

export function PackageItinerary({ itinerary, includes, excludes }: Props) {
  return (
    <>
      <div className="mt-12 space-y-6">
        {itinerary.map((item) => (
          <div key={item.day} className="flex gap-6">
            <div className="border-gold/30 bg-gold/10 text-gold flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border">
              <span className="text-xs font-semibold">{item.day}</span>
            </div>
            <div>
              <h3 className="font-display text-ivory text-xl">{item.title}</h3>
              <p className="text-muted mt-1 text-sm leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-ivory text-2xl">
            What&apos;s Included
          </h2>
          <div className="bg-gold/20 mt-4 h-px w-full" />
          <ul className="mt-6 space-y-3">
            {includes.map((item) => (
              <li
                key={item}
                className="text-ivory/80 flex items-start gap-3 text-sm"
              >
                <Check
                  className="text-gold mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-ivory text-2xl">
            What&apos;s Excluded
          </h2>
          <div className="bg-gold/20 mt-4 h-px w-full" />
          <ul className="mt-6 space-y-3">
            {excludes.map((item) => (
              <li
                key={item}
                className="text-ivory/80 flex items-start gap-3 text-sm"
              >
                <X
                  className="text-ivory/40 mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
