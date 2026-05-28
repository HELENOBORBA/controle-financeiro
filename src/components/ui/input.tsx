import * as React from "react";
import { cn } from "@/lib/utils";

/** Props do Input. */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Mensagem de erro (opcional). */
  errorMessage?: string;
  /** Descrição (opcional). */
  description?: string;
}

/** Input base (shadcn-like) com suporte a aria-describedby. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, errorMessage, description, id, ...props }, ref) => {
  const describedByIds: string[] = [];
  if (description && id) describedByIds.push(`${id}-desc`);
  if (errorMessage && id) describedByIds.push(`${id}-err`);

  return (
    <>
      <input
        id={id}
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
          className
        )}
        aria-invalid={Boolean(errorMessage) || props["aria-invalid"]}
        aria-describedby={describedByIds.length ? describedByIds.join(" ") : props["aria-describedby"]}
        ref={ref}
        {...props}
      />
      {description && id ? (
        <p id={`${id}-desc`} className="mt-1 text-xs text-muted-foreground">
          {description}
        </p>
      ) : null}
      {errorMessage && id ? (
        <p id={`${id}-err`} className="mt-1 text-xs text-destructive">
          {errorMessage}
        </p>
      ) : null}
    </>
  );
});
Input.displayName = "Input";