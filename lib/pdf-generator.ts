/**
 * Generador de PDF para cotizaciones
 */

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Quote } from "@/types";
import { formatCurrency } from "./utils";

export async function generatePDF(quote: Quote): Promise<void> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Colores Anforama (RGB)
  const turquoise: [number, number, number] = [0, 188, 212]; // #00BCD4
  const orange: [number, number, number] = [255, 152, 0]; // #FF9800
  const darkGray: [number, number, number] = [60, 60, 60];
  const lightGray: [number, number, number] = [240, 240, 240];

  // Header con logo y título
  doc.setFillColor(turquoise[0], turquoise[1], turquoise[2]);
  doc.rect(0, 0, pageWidth, 40, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont("helvetica", "bold");
  doc.text("ANFORAMA", 15, 20);

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Cotización", 15, 30);

  // Información de la cotización (derecha)
  doc.setFontSize(10);
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  const rightX = pageWidth - 15;

  doc.setFont("helvetica", "bold");
  doc.text(`Folio: ${quote.info.folio}`, rightX, 50, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text(
    `Fecha: ${new Date(quote.info.date).toLocaleDateString("es-MX")}`,
    rightX,
    56,
    { align: "right" }
  );

  // Datos del cliente
  let yPos = 70;

  doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
  doc.rect(15, yPos, pageWidth - 30, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("DATOS DEL CLIENTE", 18, yPos + 5.5);

  yPos += 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.text(`Nombre: ${quote.customer.fullName}`, 18, yPos);
  yPos += 5;
  doc.text(`Empresa: ${quote.customer.company}`, 18, yPos);
  yPos += 5;
  doc.text(`Teléfono: ${quote.customer.phone}`, 18, yPos);
  yPos += 5;
  doc.text(`Email: ${quote.customer.email}`, 18, yPos);

  yPos += 10;

  // Tabla de productos
  const tableData = quote.items.map((item, index) => [
    index + 1,
    item.product.name,
    item.product.sku,
    item.quantity,
    formatCurrency(item.unitPrice),
    formatCurrency(item.quantity * item.unitPrice),
  ]);

  autoTable(doc, {
    startY: yPos,
    head: [["#", "Producto", "SKU", "Cant.", "Precio Unit.", "Subtotal"]],
    body: tableData,
    theme: "striped",
    headStyles: {
      fillColor: turquoise,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 10,
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 60 },
      2: { cellWidth: 30 },
      3: { cellWidth: 20, halign: "center" },
      4: { cellWidth: 30, halign: "right" },
      5: { cellWidth: 30, halign: "right" },
    },
  });

  // @ts-ignore - autoTable agrega esta propiedad
  yPos = doc.lastAutoTable.finalY + 10;

  // Información adicional
  if (quote.info.deliveryTime || quote.info.paymentConditions || quote.info.notes) {
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(15, yPos, pageWidth - 30, 8, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("INFORMACIÓN ADICIONAL", 18, yPos + 5.5);

    yPos += 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    if (quote.info.deliveryTime) {
      doc.setFont("helvetica", "bold");
      doc.text("Tiempo de entrega:", 18, yPos);
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(quote.info.deliveryTime, pageWidth - 40);
      doc.text(lines, 18, yPos + 4);
      yPos += 4 * lines.length + 3;
    }

    if (quote.info.paymentConditions) {
      doc.setFont("helvetica", "bold");
      doc.text("Condiciones de pago:", 18, yPos);
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(quote.info.paymentConditions, pageWidth - 40);
      doc.text(lines, 18, yPos + 4);
      yPos += 4 * lines.length + 3;
    }

    if (quote.info.notes) {
      doc.setFont("helvetica", "bold");
      doc.text("Notas:", 18, yPos);
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(quote.info.notes, pageWidth - 40);
      doc.text(lines, 18, yPos + 4);
      yPos += 4 * lines.length + 3;
    }

    yPos += 5;
  }

  // Resumen financiero (cuadro derecho)
  const summaryX = pageWidth - 75;
  const summaryWidth = 60;
  const summaryY = yPos;

  doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
  doc.rect(summaryX, summaryY, summaryWidth, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("RESUMEN", summaryX + 3, summaryY + 5.5);

  yPos = summaryY + 12;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");

  // Subtotal
  doc.text("Subtotal:", summaryX + 3, yPos);
  doc.text(formatCurrency(quote.calculations.subtotal), summaryX + summaryWidth - 3, yPos, {
    align: "right",
  });
  yPos += 5;

  // Descuentos
  if (quote.calculations.itemsDiscount > 0) {
    doc.setTextColor(220, 53, 69);
    doc.text("Desc. productos:", summaryX + 3, yPos);
    doc.text(
      `-${formatCurrency(quote.calculations.itemsDiscount)}`,
      summaryX + summaryWidth - 3,
      yPos,
      { align: "right" }
    );
    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    yPos += 5;
  }

  if (quote.calculations.globalDiscount > 0) {
    doc.setTextColor(220, 53, 69);
    doc.text("Desc. global:", summaryX + 3, yPos);
    doc.text(
      `-${formatCurrency(quote.calculations.globalDiscount)}`,
      summaryX + summaryWidth - 3,
      yPos,
      { align: "right" }
    );
    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    yPos += 5;
  }

  // Línea separadora
  doc.setDrawColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.line(summaryX + 3, yPos, summaryX + summaryWidth - 3, yPos);
  yPos += 5;

  // Subtotal sin IVA
  doc.text("Subtotal sin IVA:", summaryX + 3, yPos);
  doc.text(
    formatCurrency(quote.calculations.totalBeforeIVA),
    summaryX + summaryWidth - 3,
    yPos,
    { align: "right" }
  );
  yPos += 5;

  // IVA
  doc.text("IVA (16%):", summaryX + 3, yPos);
  doc.text(formatCurrency(quote.calculations.iva), summaryX + summaryWidth - 3, yPos, {
    align: "right",
  });
  yPos += 5;

  // Línea separadora
  doc.line(summaryX + 3, yPos, summaryX + summaryWidth - 3, yPos);
  yPos += 5;

  // Total
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(turquoise[0], turquoise[1], turquoise[2]);
  doc.text("TOTAL:", summaryX + 3, yPos);
  doc.text(formatCurrency(quote.calculations.total), summaryX + summaryWidth - 3, yPos, {
    align: "right",
  });

  // Footer
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  const footerY = pageHeight - 15;

  doc.setDrawColor(turquoise[0], turquoise[1], turquoise[2]);
  doc.line(15, footerY - 5, pageWidth - 15, footerY - 5);

  doc.text("Anforama - Ferretería y Materiales de Construcción", pageWidth / 2, footerY, {
    align: "center",
  });
  doc.text(
    "contacto@anforama.com | Tel: (55) 1234-5678",
    pageWidth / 2,
    footerY + 4,
    { align: "center" }
  );

  // Descargar PDF
  doc.save(`Cotizacion_${quote.info.folio}.pdf`);
}
