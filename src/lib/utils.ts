import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Helper para classes condicionais com tailwind-merge. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}