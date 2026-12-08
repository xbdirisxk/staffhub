import { ChevronDown } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

import { OptionalMark } from "./text-field";

// One choice in the list: the value that is saved, and the words shown.
export type SelectOption = {
  value: string;
  label: string;
};

type SelectFieldProps = ComponentProps<"select"> & {
  label: string;
  // The choices, in the order they are shown.
  options: SelectOption[];
  error?: string;
  hint?: string;
  // Adds "· optional" after the label.
  optional?: boolean;
  // Something small at the left end of the list, such as a person's avatar.
  lead?: ReactNode;
  // Keeps the label for screen readers only, for a list that sits in a row
  // beside the words that name it.
  labelHidden?: boolean;
};

// One labelled drop-down list. It looks like TextField, so forms line up.
// An error replaces the hint.
export function SelectField({
  label,
  options,
  error,
  hint,
  optional,
  lead,
  labelHidden,
  className,
  ...selectProps
}: SelectFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error || hint;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className={labelHidden ? "sr-only" : undefined}>
        {label}
        {optional ? <OptionalMark /> : null}
      </Label>
      <div className="relative">
        {lead ? (
          <span className="pointer-events-none absolute top-1/2 left-2.5 flex -translate-y-1/2 items-center">
            {lead}
          </span>
        ) : null}
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            "h-10 w-full cursor-pointer appearance-none rounded-md border border-input bg-background pr-9 pl-3 transition-[border-color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted disabled:text-ink-soft aria-invalid:border-destructive",
            // Leaves room for the avatar at the left end.
            lead ? "pl-11" : null,
            className,
          )}
          {...selectProps}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
      {message ? (
        <p
          id={messageId}
          className={error ? "text-destructive" : "text-muted-foreground"}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
