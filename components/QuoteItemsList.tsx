"use client";

import { Trash2 } from "lucide-react";
import Image from "next/image";
import { QuoteItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";

interface QuoteItemsListProps {
  items: QuoteItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onUpdatePrice: (index: number, price: number) => void;
  onRemove: (index: number) => void;
}

export function QuoteItemsList({
  items,
  onUpdateQuantity,
  onUpdatePrice,
  onRemove,
}: QuoteItemsListProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No hay productos en la cotización</p>
        <p className="text-sm mt-2">Busca y agrega productos para comenzar</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">Imagen</TableHead>
            <TableHead>Producto</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead className="w-32">Cantidad</TableHead>
            <TableHead className="w-40">Precio Unit.</TableHead>
            <TableHead className="w-32">Subtotal</TableHead>
            <TableHead className="w-20"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => {
            const subtotal = item.quantity * item.unitPrice;

            return (
              <TableRow key={`${item.product.id}-${index}`}>
                <TableCell>
                  <div className="relative w-16 h-16 bg-gray-100 rounded">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      className="object-cover rounded"
                      sizes="64px"
                    />
                  </div>
                </TableCell>
                <TableCell className="font-medium">
                  {item.product.name}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {item.product.sku}
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      onUpdateQuantity(index, parseInt(e.target.value) || 1)
                    }
                    className="w-24"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) =>
                      onUpdatePrice(index, parseFloat(e.target.value) || 0)
                    }
                    className="w-32"
                  />
                </TableCell>
                <TableCell className="font-semibold">
                  {formatCurrency(subtotal)}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemove(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
