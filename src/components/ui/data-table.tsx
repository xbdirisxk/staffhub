import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

// A plain table in the prototype's style: a soft grey heading row, hairline
// row borders and a soft highlight under the pointer. It scrolls sideways on
// a narrow screen instead of squeezing its columns.

type DataTableProps = {
  // The table's smallest width, as a Tailwind class such as "min-w-[56rem]".
  minWidthClass?: string;
  children: ReactNode;
};

export function DataTable({ minWidthClass, children }: DataTableProps) {
  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          "w-full border-separate border-spacing-0 [&_tbody_tr:hover_td]:bg-muted [&_tbody_tr:last-child_td]:border-b-0",
          minWidthClass,
        )}
      >
        {children}
      </table>
    </div>
  );
}

type CellProps = {
  centred?: boolean;
  // Lets long text run over several lines.
  wrap?: boolean;
  className?: string;
  children?: ReactNode;
};

export function Th({ centred, className, children }: CellProps) {
  return (
    <th
      className={cn(
        "h-11 border-b bg-muted px-3.5 text-left text-small font-medium whitespace-nowrap text-muted-foreground first:rounded-tl-xl last:rounded-tr-xl",
        centred && "text-center",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({ centred, wrap, className, children }: CellProps) {
  return (
    <td
      className={cn(
        "h-13 border-b border-line-soft px-3.5 py-2 align-middle transition-colors",
        wrap ? "leading-snug" : "whitespace-nowrap",
        centred && "text-center",
        className,
      )}
    >
      {children}
    </td>
  );
}

type GroupRowProps = {
  // How many columns the table has.
  columns: number;
  children: ReactNode;
};

// A heading row that splits a long table into groups.
export function GroupRow({ columns, children }: GroupRowProps) {
  return (
    <tr>
      <td
        colSpan={columns}
        className="h-10 border-b border-line-soft bg-muted px-4.5 text-[0.8rem] font-medium tracking-[0.02em] text-muted-foreground"
      >
        {children}
      </td>
    </tr>
  );
}
