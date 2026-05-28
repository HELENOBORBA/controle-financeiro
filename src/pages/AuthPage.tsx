import React, { useCallback, useId, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageLayout } from "@/components/layout/PageLayout";
import { authService } from "@/services/authService";
import { toUserMessage } from "@/lib/serviceUtils";

const AuthSchema = z.object({
  email: z.string().email("Email inválido."),
  password: z.string().min(8, "Senha deve ter pelo menos 8 caracteres.")
});
type AuthFormValues = z.infer<typeof AuthSchema>;

/** Página de autenticação (login/cadastro). */
export default function AuthPage(): React.ReactElement {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();
  const titleId = useId();

  const from = (location.state as { from?: Location } | null)?.from?.pathname ?? "/";

  const { title, description, submitLabel, switchLabel } = useMemo(() => {
    const isSignUp = mode === "signup";
    return {
      title: isSignUp ? "Criar conta" : "Entrar",
      description: isSignUp ? "Crie sua conta para começar a controlar as finanças." : "Acesse sua conta para continuar.",
      submitLabel: isSignUp ? "Criar conta" : "Entrar",
      switchLabel: isSignUp ? "Já tem conta? Entrar" : "Não tem conta? Criar conta"
    };
  }, [mode]);

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(AuthSchema),
    defaultValues: { email: "", password: "" },
    mode: "onBlur"
  });

  const emailId = "auth-email";
  const passId = "auth-password";

  const onSubmit = useCallback(
    async (values: AuthFormValues) => {
      setServerError(null);
      setSubmitting(true);
      try {
        if (mode === "signup") await authService.signUp(values.email, values.password);
        else await authService.signInWithPassword(values.email, values.password);

        navigate(from, { replace: true });
      } catch (err: unknown) {
        setServerError(toUserMessage(err));
      } finally {
        setSubmitting(false);
      }
    },
    [from, mode, navigate]
  );

  const toggleMode = useCallback(() => {
    setServerError(null);
    setMode((m) => (m === "signin" ? "signup" : "signin"));
    form.reset({ email: form.getValues("email"), password: "" });
  }, [form]);

  const onGoogle = useCallback(async () => {
    setServerError(null);
    try {
      await authService.signInWithGoogle();
    } catch (err: unknown) {
      setServerError(toUserMessage(err));
    }
  }, []);

  return (
    <PageLayout>
      <section className="mx-auto max-w-md">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle id={titleId} className="gradient-text">
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>

          <CardContent>
            {serverError ? (
              <div role="alert" aria-live="assertive" aria-labelledby="auth-server-error" className="mb-4 rounded-md border border-destructive bg-destructive/10 p-3">
                <p id="auth-server-error" className="text-sm text-destructive">
                  {serverError}
                </p>
              </div>
            ) : null}

            <form onSubmit={form.handleSubmit(onSubmit)} aria-labelledby={titleId} className="space-y-4">
              <div>
                <label htmlFor={emailId} className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id={emailId}
                  type="email"
                  autoComplete="email"
                  {...form.register("email")}
                  errorMessage={form.formState.errors.email?.message}
                  aria-required="true"
                />
              </div>

              <div>
                <label htmlFor={passId} className="text-sm font-medium">
                  Senha
                </label>
                <Input
                  id={passId}
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  {...form.register("password")}
                  errorMessage={form.formState.errors.password?.message}
                  aria-required="true"
                />
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {submitLabel}
              </Button>

              <Button type="button" variant="outline" className="w-full" onClick={onGoogle}>
                Continuar com Google
              </Button>

              <Button type="button" variant="ghost" className="w-full" onClick={toggleMode}>
                {switchLabel}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </PageLayout>
  );
}