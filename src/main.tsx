import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { router } from "@/router";
import { AppErrorBoundary } from "@/components/system/AppErrorBoundary";
import { LoadingState } from "@/components/system/LoadingState";
import "@/index.css";

/** Cliente global do React Query (server-state). */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 3,
      refetchOnWindowFocus: false
    },
    mutations: {
      retry: 0
    }
  }
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppErrorBoundary>
        <Suspense fallback={<LoadingState label="Carregando aplicação..." />}>
          <RouterProvider router={router} />
        </Suspense>
      </AppErrorBoundary>
    </QueryClientProvider>
  </React.StrictMode>
);