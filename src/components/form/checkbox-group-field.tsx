import { useId, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

// One choice in the group: the value that is saved, and the words shown.
export type CheckboxOption = {
  value: string;
  label: string;
};

type CheckboxGroupFieldProps = Omit<ComponentProps<"input">, "type"> & {
  label: string;
  // The choices, in the order they are shown.
  options: CheckboxOption[];
  error?: string;
  hint?: string;
};

// A labelled group of tick boxes, for choosing one or more from a short list.
// Pass it the result of React Hook Form's register(): every box shares the
// one name, and the form collects the ticked values in a list.
// No box is ever ticked for the person in advance.
export function CheckboxGroupField({
  label,
  options,
  error,
  hint,
  className,
  ...inputProps
}: CheckboxGroupFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  let describedBy: string | undefined;
  if (error) {
    describedBy = errorId;
  } else if (hint) {
    describedBy = hintId;
  }

  return (
    <fieldset
      aria-describedby={describedBy}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      <legend className="mb-2 leading-none font-medium">{label}</legend>

      <div className="flex flex-col gap-1 rounded-md border bg-background p-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-sm px-2 py-1.5 transition-colors hover:bg-muted has-disabled:cursor-default has-disabled:opacity-60"
          >
            <input
              type="checkbox"
              value={option.value}
              aria-invalid={error ? true : undefined}
              className="size-4 shrink-0 accent-primary"
              {...inputProps}
            />
            {option.label}
          </label>
        ))}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-small text-destructive">
          {error}
        </p>
      ) : null}
      {!error && hint ? (
        <p id={hintId} className="text-small text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </fieldset>
  );
}
