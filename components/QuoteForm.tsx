"use client";

import { CustomerData, QuoteInfo } from "@/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface QuoteFormProps {
  customer: CustomerData;
  info: QuoteInfo;
  onCustomerChange: (customer: CustomerData) => void;
  onInfoChange: (info: QuoteInfo) => void;
}

export function QuoteForm({
  customer,
  info,
  onCustomerChange,
  onInfoChange,
}: QuoteFormProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Datos del Cliente</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nombre completo *</Label>
              <Input
                id="fullName"
                value={customer.fullName}
                onChange={(e) =>
                  onCustomerChange({ ...customer, fullName: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Empresa *</Label>
              <Input
                id="company"
                value={customer.company}
                onChange={(e) =>
                  onCustomerChange({ ...customer, company: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono *</Label>
              <Input
                id="phone"
                type="tel"
                value={customer.phone}
                onChange={(e) =>
                  onCustomerChange({ ...customer, phone: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={customer.email}
                onChange={(e) =>
                  onCustomerChange({ ...customer, email: e.target.value })
                }
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Información de la Cotización</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Folio</Label>
              <Input value={info.folio} disabled className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label>Fecha</Label>
              <Input
                value={new Date(info.date).toLocaleDateString("es-MX")}
                disabled
                className="bg-muted"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deliveryTime">Tiempo de entrega estimado</Label>
            <Textarea
              id="deliveryTime"
              value={info.deliveryTime}
              onChange={(e) =>
                onInfoChange({ ...info, deliveryTime: e.target.value })
              }
              placeholder="Ej: 3-5 días hábiles"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentConditions">Condiciones de pago</Label>
            <Textarea
              id="paymentConditions"
              value={info.paymentConditions}
              onChange={(e) =>
                onInfoChange({ ...info, paymentConditions: e.target.value })
              }
              placeholder="Ej: 50% anticipo, 50% contra entrega"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas especiales / Observaciones</Label>
            <Textarea
              id="notes"
              value={info.notes}
              onChange={(e) => onInfoChange({ ...info, notes: e.target.value })}
              placeholder="Información adicional..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
