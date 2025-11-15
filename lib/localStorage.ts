/**
 * Utilidades para manejar localStorage de forma segura
 */

import { FolioConfig, LocalStorageData } from "@/types";
import { getWeekNumber } from "./utils";

const STORAGE_KEY = "anforama_data";

/**
 * Obtiene los datos de localStorage
 */
export function getLocalStorageData(): LocalStorageData {
  if (typeof window === "undefined") {
    return getDefaultData();
  }

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return getDefaultData();
    }
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading from localStorage:", error);
    return getDefaultData();
  }
}

/**
 * Guarda datos en localStorage
 */
export function setLocalStorageData(data: LocalStorageData): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error writing to localStorage:", error);
  }
}

/**
 * Obtiene los productos favoritos
 */
export function getFavorites(): string[] {
  const data = getLocalStorageData();
  return data.favorites;
}

/**
 * Agrega un producto a favoritos
 */
export function addToFavorites(productId: string): void {
  const data = getLocalStorageData();
  if (!data.favorites.includes(productId)) {
    data.favorites.push(productId);
    setLocalStorageData(data);
  }
}

/**
 * Elimina un producto de favoritos
 */
export function removeFromFavorites(productId: string): void {
  const data = getLocalStorageData();
  data.favorites = data.favorites.filter((id) => id !== productId);
  setLocalStorageData(data);
}

/**
 * Verifica si un producto está en favoritos
 */
export function isFavorite(productId: string): boolean {
  const favorites = getFavorites();
  return favorites.includes(productId);
}

/**
 * Obtiene la configuración del folio
 */
export function getFolioConfig(): FolioConfig {
  const data = getLocalStorageData();
  return data.folioConfig;
}

/**
 * Genera el siguiente folio
 */
export function generateNextFolio(): string {
  const data = getLocalStorageData();
  const currentWeek = getWeekNumber();
  const currentYear = new Date().getFullYear();

  // Si es una nueva semana, reiniciar el contador
  if (
    data.folioConfig.week !== currentWeek ||
    data.folioConfig.year !== currentYear
  ) {
    data.folioConfig = {
      week: currentWeek,
      counter: 1,
      year: currentYear,
    };
  } else {
    data.folioConfig.counter++;
  }

  setLocalStorageData(data);

  // Formato: SEMANA-CONTADOR (ej: 2546-001)
  const yearWeek = `${String(currentYear).slice(-2)}${String(currentWeek).padStart(2, "0")}`;
  const counter = String(data.folioConfig.counter).padStart(3, "0");

  return `${yearWeek}-${counter}`;
}

/**
 * Datos por defecto
 */
function getDefaultData(): LocalStorageData {
  const currentWeek = getWeekNumber();
  const currentYear = new Date().getFullYear();

  return {
    favorites: [],
    folioConfig: {
      week: currentWeek,
      counter: 0,
      year: currentYear,
    },
  };
}
