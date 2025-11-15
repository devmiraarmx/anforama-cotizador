/**
 * Tipos y interfaces para la aplicación de cotizaciones Anforama
 */

// Producto de Shopify
export interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  variants: ShopifyVariant[];
  images: ShopifyImage[];
  tags: string[];
  productType: string;
  vendor: string;
}

export interface ShopifyVariant {
  id: string;
  title: string;
  price: string;
  sku: string;
  inventoryQuantity: number;
  availableForSale: boolean;
  image?: ShopifyImage;
}

export interface ShopifyImage {
  id: string;
  src: string;
  altText?: string;
  width: number;
  height: number;
}

// Producto simplificado para la aplicación
export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number; // Precio con IVA incluido
  image: string;
  available: boolean;
}

// Producto en la cotización
export interface QuoteItem {
  product: Product;
  quantity: number;
  unitPrice: number; // Precio unitario editable (con IVA incluido)
  discount: number; // Descuento por producto (en pesos)
  discountPercentage?: number; // Descuento por producto (en porcentaje)
}

// Datos del cliente
export interface CustomerData {
  fullName: string;
  company: string;
  phone: string;
  email: string;
}

// Información de la cotización
export interface QuoteInfo {
  folio: string; // Formato: SEMANA-NUMERO (ej: 2546-001)
  date: string; // ISO date string
  deliveryTime: string;
  paymentConditions: string;
  notes: string;
}

// Descuentos y cálculos
export interface QuoteCalculations {
  subtotal: number; // Suma de productos sin descuentos (con IVA)
  itemsDiscount: number; // Descuentos aplicados a productos individuales
  globalDiscount: number; // Descuento global sobre el total
  globalDiscountPercentage?: number; // Descuento global en porcentaje
  totalBeforeIVA: number; // Total sin IVA
  iva: number; // Monto del IVA (16%)
  total: number; // Total final
}

// Cotización completa
export interface Quote {
  customer: CustomerData;
  info: QuoteInfo;
  items: QuoteItem[];
  calculations: QuoteCalculations;
}

// Configuración del folio
export interface FolioConfig {
  week: number; // Número de semana del año
  counter: number; // Contador de cotizaciones en la semana
  year: number; // Año de la semana
}

// Datos para localStorage
export interface LocalStorageData {
  favorites: string[]; // Array de IDs de productos favoritos
  folioConfig: FolioConfig;
}

// Respuesta de la API de Shopify
export interface ShopifyAPIResponse {
  products: ShopifyProduct[];
  hasNextPage: boolean;
  cursor?: string;
}

// Estados de carga
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// Tipo de descuento
export type DiscountType = 'percentage' | 'fixed';
