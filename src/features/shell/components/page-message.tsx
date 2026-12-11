import type { ReactNode } from "react";

type PageMessageProps = {
  title: string;
  // True while the page is loading. Shows the turning ring, not the box.
  loading?: boolean;
  // A sentence or a button under the title.
  children?: ReactNode;
};

// A short message in the place of a page's content: while it loads, when it
// could not be loaded, or when the person may not see it.
export function PageMessage({ title, loading, children }: PageMessageProps) {
  if (loading) {
    return (
      <section
        role="status"
        className="mt-20 flex w-full max-w-md animate-page-in flex-col items-center gap-4 self-center text-center"
      >
        {/* A pale ring with a teal arc that turns on it. */}
        <span aria-hidden className="relative size-11">
          <span className="absolute inset-0 rounded-full border-[3px] border-brand-soft" />
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-primary motion-reduce:animate-none" />
        </span>
        <h2 className="font-medium text-ink-soft">{title}</h2>
      </section>
    );
  }

  return (
    <section className="mt-10 flex w-full max-w-md flex-col items-center gap-3 self-center rounded-xl border border-dashed bg-muted px-6 py-10 text-center">
      <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
      {children ? (
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          {children}
        </div>
      ) : null}
    </section>
  );
}
