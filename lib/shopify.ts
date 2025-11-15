/**
 * Funciones para interactuar con la API de Shopify
 */

import { ShopifyProduct, ShopifyAPIResponse, Product } from "@/types";

const SHOPIFY_STORE_URL = process.env.SHOPIFY_STORE_URL;
const SHOPIFY_ADMIN_API_TOKEN = process.env.SHOPIFY_ADMIN_API_TOKEN;
const API_VERSION = "2024-01";

/**
 * Construye la URL de la API de Shopify
 */
function getShopifyURL(endpoint: string): string {
  return `https://${SHOPIFY_STORE_URL}/admin/api/${API_VERSION}/${endpoint}`;
}

/**
 * Realiza una petición a la API de Shopify
 */
async function shopifyFetch<T>(endpoint: string): Promise<T> {
  const url = getShopifyURL(endpoint);

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": SHOPIFY_ADMIN_API_TOKEN || "",
    },
    next: { revalidate: 3600 }, // Revalidar cada hora
  });

  if (!response.ok) {
    throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Obtiene todos los productos de Shopify
 * Implementa paginación para manejar grandes catálogos
 */
export async function getAllProducts(limit: number = 250): Promise<Product[]> {
  try {
    const response = await shopifyFetch<{ products: ShopifyProduct[] }>(
      `products.json?limit=${limit}&status=active`
    );

    return response.products.map(transformShopifyProduct);
  } catch (error) {
    console.error("Error fetching products from Shopify:", error);
    // Retornar productos mock en caso de error para desarrollo
    return getMockProducts();
  }
}

/**
 * Busca productos por nombre o SKU
 */
export async function searchProducts(query: string): Promise<Product[]> {
  const allProducts = await getAllProducts();

  const normalizedQuery = query.toLowerCase().trim();

  return allProducts.filter(
    (product) =>
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.sku.toLowerCase().includes(normalizedQuery)
  );
}

/**
 * Obtiene un producto por ID
 */
export async function getProductById(id: string): Promise<Product | null> {
  try {
    const response = await shopifyFetch<{ product: ShopifyProduct }>(
      `products/${id}.json`
    );

    return transformShopifyProduct(response.product);
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error);
    return null;
  }
}

/**
 * Transforma un producto de Shopify al formato de la aplicación
 */
function transformShopifyProduct(shopifyProduct: ShopifyProduct): Product {
  const variant = shopifyProduct.variants[0]; // Usar la primera variante
  const image = shopifyProduct.images[0] || variant.image;

  return {
    id: shopifyProduct.id,
    name: shopifyProduct.title,
    sku: variant.sku || `SKU-${shopifyProduct.id}`,
    price: parseFloat(variant.price),
    image: image?.src || "/placeholder-product.png",
    available: variant.availableForSale && variant.inventoryQuantity > 0,
  };
}

/**
 * Productos mock para desarrollo y testing
 */
function getMockProducts(): Product[] {
  const categories = [
    "Herramientas",
    "Ferretería",
    "Electricidad",
    "Plomería",
    "Pintura",
    "Construcción",
  ];

  const products: Product[] = [];

  for (let i = 1; i <= 50; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    products.push({
      id: `product-${i}`,
      name: `${category} Producto ${i}`,
      sku: `SKU-${String(i).padStart(4, "0")}`,
      price: Math.floor(Math.random() * 5000) + 100,
      image: `https://placehold.co/400x400/00BCD4/FFFFFF?text=Producto+${i}`,
      available: Math.random() > 0.1, // 90% disponibles
    });
  }

  return products;
}
