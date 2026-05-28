import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";

/** Label base. */
export function Label({ className, ...props }: React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>): React.ReactElement {
  return <LabelPrimitive.Root className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", className)} {...props} />;
}