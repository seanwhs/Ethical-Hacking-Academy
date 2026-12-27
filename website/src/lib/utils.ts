import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// License: MIT — Ethical Hacking Academy portal (shadcn-style utility).
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
