import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type AuthCardProps = {
  title: string;
  lead?: ReactNode;
  // Shown above the title: a back link or the setup steps.
  top?: ReactNode;
  // A wider card, for screens with more to fill in.
  wide?: boolean;
  // A panel beside the form. The card becomes a two-column card, and the
  // panel moves under the form on a narrow screen.
  aside?: ReactNode;
  children: ReactNode;
};

// The white card every sign-in screen sits in.
// Inputs inside it are taller than in the rest of the app, as in the prototype.
export function AuthCard({
  title,
  lead,
  top,
  wide,
  aside,
  children,
}: AuthCardProps) {
  let widthClasses = "max-w-[30.5rem]";
  if (wide) {
    widthClasses = "max-w-xl";
  }
  if (aside) {
    widthClasses = "max-w-[30.5rem] lg:flex lg:max-w-[69.5rem]";
  }

  return (
    <section
      className={cn(
        "w-full rounded-2xl border bg-card shadow-card",
        "[&_[data-slot=input]]:h-12 [&_[data-slot=input]]:rounded-lg",
        widthClasses,
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-5 px-6 pt-7 pb-7 sm:px-9 sm:pt-9 sm:pb-8",
          // Beside a panel the form gets more room and sits in the middle.
          aside && "lg:justify-center lg:px-14 lg:py-12",
        )}
      >
        {top}
        <div>
          <h1
            className={cn(
              "text-2xl font-semibold tracking-[-0.01em] text-balance",
              aside && "lg:text-[1.75rem]",
            )}
          >
            {title}
          </h1>
          {lead ? <p className="mt-1 text-muted-foreground">{lead}</p> : null}
        </div>
        {children}
      </div>

      {aside ? (
        <aside className="mx-3 mb-3 overflow-hidden rounded-xl lg:m-3 lg:w-[27rem] lg:shrink-0">
          {aside}
        </aside>
      ) : null}
    </section>
  );
}

// Text that stands out inside a lead paragraph, such as an email address.
export function Strong({ children }: { children: ReactNode }) {
  return <b className="font-semibold text-foreground">{children}</b>;
}
