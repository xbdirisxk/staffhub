import { useId, type ComponentProps, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
  hint?: string;
  // Adds "· optional" after the label.
  optional?: boolean;
  // A short note or a pill at the right end of the input, such as "cm".
  trail?: ReactNode;
};

// One labelled text input. Every form uses this, so labels, hints and error
// messages look the same everywhere. An error replaces the hint.
export function TextField({
  label,
  error,
  hint,
  optional,
  trail,
  className,
  ...inputProps
}: TextFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error || hint;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label}
        {optional ? <OptionalMark /> : null}
      </Label>
      <div className="relative">
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          // Leaves room for the note at the right end.
          className={cn(trail ? "pr-24" : null, className)}
          {...inputProps}
        />
        {trail ? (
          <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 items-center text-small text-muted-foreground">
            {trail}
          </span>
        ) : null}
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

// The "· optional" after a label, in a lighter weight.
export function OptionalMark() {
  return <span className="font-normal text-muted-foreground">· optional</span>;
}
