import React, { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";

const AuthPage = lazy(() => import("@/pages/AuthPage"));
const HomePage = lazy(() => import("@/pages/HomePage"));
const FamilyMembersPage = lazy(() => import("@/pages/FamilyMembersPage"));
const FinancialAccountsPage = lazy(() => import("@/pages/FinancialAccountsPage"));
const CategoriesPage = lazy(() => import("@/pages/CategoriesPage"));
const TransactionsPage = lazy(() => import("@/pages/TransactionsPage"));
const BudgetsPage = lazy(() => import("@/pages/BudgetsPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

/** Router principal da aplicação. */
export const router = createBrowserRouter([
  { path: "/auth", element: <AuthPage /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <HomePage />
      </ProtectedRoute>
    )
  },
  {
    path: "/family-members",
    element: (
      <ProtectedRoute>
        <FamilyMembersPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/financial-accounts",
    element: (
      <ProtectedRoute>
        <FinancialAccountsPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/categories",
    element: (
      <ProtectedRoute>
        <CategoriesPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/transactions",
    element: (
      <ProtectedRoute>
        <TransactionsPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/budgets",
    element: (
      <ProtectedRoute>
        <BudgetsPage />
      </ProtectedRoute>
    )
  },
  { path: "*", element: <NotFoundPage /> }
]);