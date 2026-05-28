import React from "react";
import { Link } from "react-router-dom";
import { PageLayout } from "@/components/layout/PageLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";

/** Página 404 acessível. */
export default function NotFoundPage(): React.ReactElement {
  return (
    <PageLayout>
      <PageHeader title="Página não encontrada" description="O endereço acessado não existe ou foi movido." />
      <div className="mt-8">
        <Button asChild>
          <Link to="/">Voltar ao Dashboard</Link>
        </Button>
      </div>
    </PageLayout>
  );
}