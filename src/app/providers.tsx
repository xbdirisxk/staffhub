"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

// Sets up TanStack Query for the whole app, as the Next.js guide describes:
// node_modules/next/dist/docs/01-app/02-guides/client-side-data-fetching/tanstack-query.md

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  // On the server: a new client for every request, so requests never share data.
  if (typeof window === "undefined") {
    return new QueryClient();
  }

  // In the browser: one client, kept for as long as the tab is open.
  browserQueryClient ??= new QueryClient();
  return browserQueryClient;
}

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      {children}
    </QueryClientProvider>
  );
}
