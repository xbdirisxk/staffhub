"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useId } from "react";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";

const CODE_LENGTH = 6;
const SLOT_POSITIONS = [0, 1, 2, 3, 4, 5];

type CodeFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoFocus?: boolean;
};

// Six boxes for a 6-digit code. It accepts digits only, and a pasted code
// fills all the boxes at once.
export function CodeField({
  label,
  value,
  onChange,
  error,
  autoFocus,
}: CodeFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <InputOTP
        id={id}
        maxLength={CODE_LENGTH}
        pattern={REGEXP_ONLY_DIGITS}
        inputMode="numeric"
        value={value}
        onChange={onChange}
        autoFocus={autoFocus}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      >
        <InputOTPGroup>
          {SLOT_POSITIONS.map((position) => (
            <InputOTPSlot
              key={position}
              index={position}
              aria-invalid={error ? true : undefined}
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {error ? (
        <p id={errorId} className="text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
