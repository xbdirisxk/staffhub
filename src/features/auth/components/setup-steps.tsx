import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const STEP_NAMES = ["Set password", "Two-step verification", "Sign in"];

type SetupStepsProps = {
  // 0 for the first step, 1 for the second, 2 for the third.
  currentStep: number;
};

// The three steps a newly invited person goes through.
export function SetupSteps({ currentStep }: SetupStepsProps) {
  return (
    <ol
      aria-label="Account setup steps"
      className="flex flex-wrap items-center gap-x-3.5 gap-y-2 font-medium text-muted-foreground"
    >
      {STEP_NAMES.map((stepName, index) => {
        const isDone = index < currentStep;
        const isCurrent = index === currentStep;
        const isLast = index === STEP_NAMES.length - 1;

        return (
          <li
            key={stepName}
            aria-current={isCurrent ? "step" : undefined}
            className="flex items-center gap-2"
          >
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full border-[1.5px] text-xs",
                isDone && "border-success-soft bg-success-soft text-success",
                isCurrent && "border-primary bg-primary text-white",
              )}
            >
              {isDone ? (
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={cn(
                isDone && "text-success",
                isCurrent && "text-foreground",
              )}
            >
              {stepName}
              {isDone ? <span className="sr-only"> (done)</span> : null}
            </span>
            {isLast ? null : (
              <span className="ml-1.5 h-px w-5 bg-border" aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}
