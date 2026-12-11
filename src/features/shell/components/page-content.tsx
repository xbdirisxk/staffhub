import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PageContentProps = {
  // For example "max-w-5xl", to keep a form page from growing too wide.
  className?: string;
  children: ReactNode;
};

// The area under the top bar that holds a page's content. It gives every page
// the same padding, and the content slides up a little as the page appears.
export function PageContent({ className, children }: PageContentProps) {
  return (
    <main
      className={cn(
        "flex w-full animate-page-in flex-col gap-5 px-4 pt-5 pb-10 sm:px-6",
        className,
      )}
    >
      {children}
    </main>
  );
}

type PageHeadProps = {
  title: ReactNode;
  // One line under the title.
  sub?: ReactNode;
  // Filters or tabs on the right.
  children?: ReactNode;
};

// The page's title at the top of its content.
export function PageHead({ title, sub, children }: PageHeadProps) {
  return (
    <div className="flex flex-wrap items-end gap-3.5">
      <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-[-0.01em] text-balance">
          {title}
        </h1>
        {sub ? <p className="text-muted-foreground">{sub}</p> : null}
      </div>
      {children ? (
        <div className="flex flex-wrap items-center gap-2.5">{children}</div>
      ) : null}
    </div>
  );
}
