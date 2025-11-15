"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { LogOut, FileText, Download, Star } from "lucide-react";
import { Product, QuoteItem, CustomerData, QuoteInfo, QuoteCalculations, Quote } from "@/types";
import { Button } from "@/components/ui/button";
import { ProductSearch } from "@/components/ProductSearch";
import { ProductCard } from "@/components/ProductCard";
import { QuoteItemsList } from "@/components/QuoteItemsList";
import { QuoteForm } from "@/components/QuoteForm";
import { QuoteCalculations as QuoteCalculationsComponent } from "@/components/QuoteCalculations";
import { Separator } from "@/components/ui/separator";
import { generateNextFolio, getFavorites } from "@/lib/localStorage";
import { priceWithoutIVA, calculateIVA } from "@/lib/utils";
import { generatePDF } from "@/lib/pdf-generator";
import { generateDOCX } from "@/lib/docx-generator";

export default function DashboardPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);

  const [customer, setCustomer] = useState<CustomerData>({
    fullName: "",
    company: "",
    phone: "",
    email: "",
  });

  const [quoteInfo, setQuoteInfo] = useState<QuoteInfo>({
    folio: generateNextFolio(),
    date: new Date().toISOString(),
    deliveryTime: "",
    paymentConditions: "",
    notes: "",
  });

  const [calculations, setCalculations] = useState<QuoteCalculations>({
    subtotal: 0,
    itemsDiscount: 0,
    globalDiscount: 0,
    totalBeforeIVA: 0,
    iva: 0,
    total: 0,
  });

  // Cargar productos inicialmente
  useEffect(() => {
    loadProducts();
  }, []);

  // Actualizar productos favoritos cuando cambien los productos
  useEffect(() => {
    const favorites = getFavorites();
    const favProds = products.filter((p) => favorites.includes(p.id));
    setFavoriteProducts(favProds);
  }, [products]);

  // Recalcular totales cuando cambien los items
  useEffect(() => {
    calculateTotals();
  }, [quoteItems]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/shopify/products");
      const data = await response.json();
      setProducts(data.products);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      if (!query.trim()) {
        setFilteredProducts([]);
        return;
      }

      const normalizedQuery = query.toLowerCase();
      const filtered = products.filter(
        (p) =>
          p.name.toLowerCase().includes(normalizedQuery) ||
          p.sku.toLowerCase().includes(normalizedQuery)
      );
      setFilteredProducts(filtered);
    },
    [products]
  );

  const addToQuote = (product: Product) => {
    // Verificar si el producto ya está en la cotización
    const existingIndex = quoteItems.findIndex(
      (item) => item.product.id === product.id
    );

    if (existingIndex >= 0) {
      // Incrementar cantidad
      const newItems = [...quoteItems];
      newItems[existingIndex].quantity++;
      setQuoteItems(newItems);
    } else {
      // Agregar nuevo item
      const newItem: QuoteItem = {
        product,
        quantity: 1,
        unitPrice: product.price,
        discount: 0,
      };
      setQuoteItems([...quoteItems, newItem]);
    }
  };

  const updateQuantity = (index: number, quantity: number) => {
    const newItems = [...quoteItems];
    newItems[index].quantity = Math.max(1, quantity);
    setQuoteItems(newItems);
  };

  const updatePrice = (index: number, price: number) => {
    const newItems = [...quoteItems];
    newItems[index].unitPrice = Math.max(0, price);
    setQuoteItems(newItems);
  };

  const removeItem = (index: number) => {
    setQuoteItems(quoteItems.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    const subtotal = quoteItems.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );

    const itemsDiscount = quoteItems.reduce((sum, item) => sum + item.discount, 0);

    const totalAfterItemDiscounts = subtotal - itemsDiscount;

    // Aplicar descuento global (sobre el total con IVA)
    const totalAfterAllDiscounts =
      totalAfterItemDiscounts - calculations.globalDiscount;

    // Desglosar IVA
    const totalBeforeIVA = priceWithoutIVA(totalAfterAllDiscounts);
    const iva = calculateIVA(totalAfterAllDiscounts);

    setCalculations({
      ...calculations,
      subtotal,
      itemsDiscount,
      totalBeforeIVA,
      iva,
      total: totalAfterAllDiscounts,
    });
  };

  const handleGlobalDiscount = (value: number, isPercentage: boolean) => {
    const subtotal = quoteItems.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const itemsDiscount = quoteItems.reduce((sum, item) => sum + item.discount, 0);
    const totalAfterItemDiscounts = subtotal - itemsDiscount;

    let globalDiscount = 0;
    if (isPercentage) {
      globalDiscount = (totalAfterItemDiscounts * value) / 100;
    } else {
      globalDiscount = value;
    }

    setCalculations({
      ...calculations,
      globalDiscount,
      globalDiscountPercentage: isPercentage ? value : undefined,
    });
  };

  const handleExportPDF = async () => {
    const quote: Quote = {
      customer,
      info: quoteInfo,
      items: quoteItems,
      calculations,
    };

    await generatePDF(quote);
  };

  const handleExportDOCX = async () => {
    const quote: Quote = {
      customer,
      info: quoteInfo,
      items: quoteItems,
      calculations,
    };

    await generateDOCX(quote);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const displayProducts = showFavorites ? favoriteProducts : filteredProducts;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-anforama-turquoise to-anforama-orange rounded-full flex items-center justify-center">
                <span className="text-white text-xl font-bold">A</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">Anforama</h1>
                <p className="text-sm text-muted-foreground">
                  Generador de Cotizaciones
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna izquierda - Búsqueda y productos */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Buscar Productos</h2>
              <ProductSearch onSearch={handleSearch} loading={loading} />
              <div className="mt-4 flex gap-2">
                <Button
                  variant={showFavorites ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowFavorites(!showFavorites)}
                  className={
                    showFavorites
                      ? "bg-anforama-orange hover:bg-anforama-orange/90"
                      : ""
                  }
                >
                  <Star className="h-4 w-4 mr-2" />
                  Favoritos ({favoriteProducts.length})
                </Button>
              </div>
            </div>

            {/* Grid de productos */}
            {displayProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {displayProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToQuote={addToQuote}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white p-12 rounded-lg shadow-sm text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {showFavorites
                    ? "No tienes productos favoritos"
                    : searchQuery
                    ? "No se encontraron productos"
                    : "Usa el buscador para encontrar productos"}
                </p>
              </div>
            )}

            {/* Lista de productos en cotización */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h2 className="text-lg font-semibold mb-4">
                Productos en Cotización ({quoteItems.length})
              </h2>
              <QuoteItemsList
                items={quoteItems}
                onUpdateQuantity={updateQuantity}
                onUpdatePrice={updatePrice}
                onRemove={removeItem}
              />
            </div>
          </div>

          {/* Columna derecha - Formulario y cálculos */}
          <div className="space-y-6">
            <QuoteForm
              customer={customer}
              info={quoteInfo}
              onCustomerChange={setCustomer}
              onInfoChange={setQuoteInfo}
            />

            <QuoteCalculationsComponent
              calculations={calculations}
              onGlobalDiscountChange={handleGlobalDiscount}
            />

            <div className="bg-white p-6 rounded-lg shadow-sm space-y-3">
              <Button
                className="w-full bg-anforama-turquoise hover:bg-anforama-turquoise/90"
                onClick={handleExportPDF}
                disabled={quoteItems.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Descargar PDF
              </Button>
              <Button
                className="w-full bg-anforama-orange hover:bg-anforama-orange/90"
                onClick={handleExportDOCX}
                disabled={quoteItems.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Descargar DOCX
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
