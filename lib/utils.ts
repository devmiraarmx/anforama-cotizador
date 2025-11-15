import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Calcula el número de semana del año ISO 8601
 */
export function getWeekNumber(date: Date = new Date()): number {
  const target = new Date(date.valueOf());
  const dayNr = (date.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNr + 3);
  const firstThursday = target.valueOf();
  target.setMonth(0, 1);
  if (target.getDay() !== 4) {
    target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
  }
  return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
}

/**
 * Formatea un número como moneda mexicana
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
}

/**
 * Calcula el precio sin IVA (precio con IVA / 1.16)
 */
export function priceWithoutIVA(priceWithIVA: number): number {
  return priceWithIVA / 1.16;
}

/**
 * Calcula el IVA de un precio (precio con IVA - precio sin IVA)
 */
export function calculateIVA(priceWithIVA: number): number {
  return priceWithIVA - priceWithoutIVA(priceWithIVA);
}
