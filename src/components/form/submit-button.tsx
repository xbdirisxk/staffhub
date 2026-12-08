import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

type SubmitButtonProps = {
  pending: boolean;
  children: ReactNode;
};

// The main button of a form. While the form is being sent it shows a spinner
// and cannot be pressed twice.
export function SubmitButton({ pending, children }: SubmitButtonProps) {
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? <LoaderCircle className="animate-spin" aria-hidden /> : null}
      {children}
    </Button>
  );
}
