import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

// The white box with a hairline border that most content sits in, and the
// rows that go inside it. Taken from the prototype.

type CardProps = {
  className?: string;
  children: ReactNode;
};

export function Card({ className, children }: CardProps) {
  return (
    <section className={cn("min-w-0 rounded-xl border bg-card", className)}>
      {children}
    </section>
  );
}

type CardHeaderProps = {
  title: string;
  // Shown on the right: a link, a button or a short note.
  right?: ReactNode;
};

export function CardHeader({ title, right }: CardHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4.5 py-3.5">
      <h2 className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
      {right ? (
        <span className="text-small text-muted-foreground">{right}</span>
      ) : null}
    </div>
  );
}

// A padded area for free content, such as a form.
export function CardBody({ className, children }: CardProps) {
  return (
    <div className={cn("flex flex-col gap-4 px-4.5 pb-5", className)}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children }: CardProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2.5 border-t border-line-soft px-4.5 py-3 text-small text-muted-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}

const rowClasses =
  "flex min-h-13 items-center gap-3 border-t border-line-soft px-4.5 py-2";

type RowProps = {
  className?: string;
  children: ReactNode;
};

// One line in a list inside a card.
export function Row({ className, children }: RowProps) {
  return <div className={cn(rowClasses, className)}>{children}</div>;
}

type RowLinkProps = RowProps & {
  href: string;
};

// The same line, but the whole of it is a link.
export function RowLink({ href, className, children }: RowLinkProps) {
  return (
    <Link
      href={href}
      className={cn(rowClasses, "transition-colors hover:bg-muted", className)}
    >
      {children}
    </Link>
  );
}

type RowTextProps = {
  title: ReactNode;
  detail?: ReactNode;
  className?: string;
};

// The two lines of text in a row: a title and a smaller line under it.
export function RowText({ title, detail, className }: RowTextProps) {
  return (
    <span className={cn("min-w-0 flex-1", className)}>
      <b className="block font-medium">{title}</b>
      {detail ? (
        <span className="mt-px block text-small text-muted-foreground">
          {detail}
        </span>
      ) : null}
    </span>
  );
}

type KeyValueProps = {
  label: string;
  children: ReactNode;
};

// A label on the left and its value on the right, for facts about a record.
export function KeyValue({ label, children }: KeyValueProps) {
  return (
    <div className="flex min-h-11 flex-col gap-0.5 border-t border-line-soft px-4.5 py-2.5 first-of-type:border-t-0 sm:flex-row sm:items-start sm:gap-4">
      <span className="text-muted-foreground sm:w-44 sm:shrink-0">{label}</span>
      <span className="min-w-0 flex-1">{children}</span>
    </div>
  );
}
