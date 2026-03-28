import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Returns a bg-* Tailwind class for a 0-100 score. */
export function scoreBarColor(score: number): string {
  if (score < 40) return 'bg-red-500';
  if (score < 60) return 'bg-amber-500';
  if (score < 80) return 'bg-green-500';
  return 'bg-blue-500';
}

/** Returns a text-* Tailwind class for a 0-100 score. */
export function scoreTextColor(score: number): string {
  if (score < 40) return 'text-red-400';
  if (score < 60) return 'text-amber-400';
  if (score < 80) return 'text-green-400';
  return 'text-blue-400';
}
