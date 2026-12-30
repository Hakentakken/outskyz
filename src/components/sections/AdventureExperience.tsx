"use client";

import { Calendar } from "lucide-react";

interface Step {
  time: string;
  title: string;
  description: string;
}

interface Props {
  steps: Step[];
}

export function AdventureExperience({ steps }: Props) {
  return (
    <div className="mt-12 space-y-6">
      {steps.map((step) => (
        <div key={step.title} className="flex gap-6">
          <div className="border-gold/30 bg-gold/10 text-gold flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border">
            <Calendar className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-gold text-lg">
                {step.time}
              </span>
              <h3 className="font-display text-ivory text-xl">{step.title}</h3>
            </div>
            <p className="text-muted mt-1 text-sm leading-relaxed">
              {step.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
