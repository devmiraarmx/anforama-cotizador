"use client";

import { useState } from "react";
import Image from "next/image";
import { Star, Plus } from "lucide-react";
import { Product } from "@/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { isFavorite, addToFavorites, removeFromFavorites } from "@/lib/localStorage";

interface ProductCardProps {
  product: Product;
  onAddToQuote: (product: Product) => void;
}

export function ProductCard({ product, onAddToQuote }: ProductCardProps) {
  const [favorite, setFavorite] = useState(isFavorite(product.id));

  const toggleFavorite = () => {
    if (favorite) {
      removeFromFavorites(product.id);
    } else {
      addToFavorites(product.id);
    }
    setFavorite(!favorite);
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-square bg-gray-100">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 bg-white/80 hover:bg-white"
          onClick={toggleFavorite}
        >
          <Star
            className={`h-5 w-5 ${
              favorite ? "fill-anforama-orange text-anforama-orange" : ""
            }`}
          />
        </Button>
        {!product.available && (
          <Badge
            variant="destructive"
            className="absolute top-2 left-2"
          >
            No disponible
          </Badge>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm line-clamp-2 min-h-[40px]">
          {product.name}
        </h3>
        <p className="text-xs text-muted-foreground mt-1">SKU: {product.sku}</p>
        <p className="text-lg font-bold text-anforama-turquoise mt-2">
          {formatCurrency(product.price)}
        </p>
        <p className="text-xs text-muted-foreground">IVA incluido</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full bg-anforama-turquoise hover:bg-anforama-turquoise/90"
          onClick={() => onAddToQuote(product)}
          disabled={!product.available}
        >
          <Plus className="h-4 w-4 mr-2" />
          Agregar a cotización
        </Button>
      </CardFooter>
    </Card>
  );
}
