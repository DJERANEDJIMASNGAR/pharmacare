import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Formate un montant en francs CFA (XAF), sans décimales : 113 400 FCFA */
export function formatFCFA(value: number | string | null | undefined): string {
  const n = Number(value ?? 0)
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0)} FCFA`
}
