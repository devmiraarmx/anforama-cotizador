"use client";

import type { QuoteCalculations as QuoteCalculationsType } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";

interface QuoteCalculationsProps {
  calculations: QuoteCalculationsType;
  onGlobalDiscountChange: (discount: number, isPercentage: boolean) => void;
}

export function QuoteCalculations({
  calculations,
  onGlobalDiscountChange,
}: QuoteCalculationsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumen de Cotización</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal (con IVA):</span>
          <span className="font-semibold">
            {formatCurrency(calculations.subtotal)}
          </span>
        </div>

        {calculations.itemsDiscount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              Descuentos por producto:
            </span>
            <span className="text-destructive">
              -{formatCurrency(calculations.itemsDiscount)}
            </span>
          </div>
        )}

        <div className="space-y-2">
          <Label>Descuento global</Label>
          <div className="flex gap-2">
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder="Monto"
              onChange={(e) =>
                onGlobalDiscountChange(parseFloat(e.target.value) || 0, false)
              }
            />
            <Input
              type="number"
              min="0"
              max="100"
              step="0.1"
              placeholder="%"
              onChange={(e) =>
                onGlobalDiscountChange(parseFloat(e.target.value) || 0, true)
              }
            />
          </div>
        </div>

        {calculations.globalDiscount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Descuento global:</span>
            <span className="text-destructive">
              -{formatCurrency(calculations.globalDiscount)}
            </span>
          </div>
        )}

        <Separator />

        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal sin IVA:</span>
          <span>{formatCurrency(calculations.totalBeforeIVA)}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">IVA (16%):</span>
          <span>{formatCurrency(calculations.iva)}</span>
        </div>

        <Separator />

        <div className="flex justify-between text-lg font-bold">
          <span>Total:</span>
          <span className="text-anforama-turquoise">
            {formatCurrency(calculations.total)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
