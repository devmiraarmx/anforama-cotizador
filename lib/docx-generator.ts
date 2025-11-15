/**
 * Generador de DOCX para cotizaciones
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableCell,
  TableRow,
  WidthType,
  AlignmentType,
  BorderStyle,
  HeadingLevel,
} from "docx";
import { Quote } from "@/types";
import { formatCurrency } from "./utils";

export async function generateDOCX(quote: Quote): Promise<void> {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Header / Título
          new Paragraph({
            text: "ANFORAMA",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: "Cotización",
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Información del folio y fecha
          new Paragraph({
            children: [
              new TextRun({
                text: `Folio: `,
                bold: true,
              }),
              new TextRun(quote.info.folio),
              new TextRun({
                text: `    Fecha: `,
                bold: true,
              }),
              new TextRun(new Date(quote.info.date).toLocaleDateString("es-MX")),
            ],
            alignment: AlignmentType.RIGHT,
            spacing: { after: 300 },
          }),

          // Datos del cliente
          new Paragraph({
            text: "DATOS DEL CLIENTE",
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 200, after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Nombre: ", bold: true }),
              new TextRun(quote.customer.fullName),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Empresa: ", bold: true }),
              new TextRun(quote.customer.company),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Teléfono: ", bold: true }),
              new TextRun(quote.customer.phone),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Email: ", bold: true }),
              new TextRun(quote.customer.email),
            ],
            spacing: { after: 300 },
          }),

          // Tabla de productos
          new Paragraph({
            text: "PRODUCTOS",
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 200, after: 200 },
          }),

          createProductsTable(quote),

          // Información adicional
          ...(quote.info.deliveryTime ||
          quote.info.paymentConditions ||
          quote.info.notes
            ? [
                new Paragraph({
                  text: "INFORMACIÓN ADICIONAL",
                  heading: HeadingLevel.HEADING_3,
                  spacing: { before: 400, after: 200 },
                }),
              ]
            : []),

          ...(quote.info.deliveryTime
            ? [
                new Paragraph({
                  children: [
                    new TextRun({ text: "Tiempo de entrega: ", bold: true }),
                    new TextRun(quote.info.deliveryTime),
                  ],
                  spacing: { after: 100 },
                }),
              ]
            : []),

          ...(quote.info.paymentConditions
            ? [
                new Paragraph({
                  children: [
                    new TextRun({ text: "Condiciones de pago: ", bold: true }),
                    new TextRun(quote.info.paymentConditions),
                  ],
                  spacing: { after: 100 },
                }),
              ]
            : []),

          ...(quote.info.notes
            ? [
                new Paragraph({
                  children: [
                    new TextRun({ text: "Notas: ", bold: true }),
                    new TextRun(quote.info.notes),
                  ],
                  spacing: { after: 100 },
                }),
              ]
            : []),

          // Resumen financiero
          new Paragraph({
            text: "RESUMEN",
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 400, after: 200 },
          }),

          createSummaryTable(quote),

          // Footer
          new Paragraph({
            text: "Anforama - Ferretería y Materiales de Construcción",
            alignment: AlignmentType.CENTER,
            spacing: { before: 600 },
          }),
          new Paragraph({
            text: "contacto@anforama.com | Tel: (55) 1234-5678",
            alignment: AlignmentType.CENTER,
          }),
        ],
      },
    ],
  });

  // Generar y descargar el archivo
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Cotizacion_${quote.info.folio}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function createProductsTable(quote: Quote): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "#", bold: true })] })],
        width: { size: 5, type: WidthType.PERCENTAGE },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "Producto", bold: true })] })],
        width: { size: 35, type: WidthType.PERCENTAGE },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "SKU", bold: true })] })],
        width: { size: 15, type: WidthType.PERCENTAGE },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "Cant.", bold: true })] })],
        width: { size: 10, type: WidthType.PERCENTAGE },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "Precio Unit.", bold: true })] })],
        width: { size: 17.5, type: WidthType.PERCENTAGE },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: "Subtotal", bold: true })] })],
        width: { size: 17.5, type: WidthType.PERCENTAGE },
      }),
    ],
  });

  const dataRows = quote.items.map(
    (item, index) =>
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph((index + 1).toString())],
          }),
          new TableCell({
            children: [new Paragraph(item.product.name)],
          }),
          new TableCell({
            children: [new Paragraph(item.product.sku)],
          }),
          new TableCell({
            children: [new Paragraph(item.quantity.toString())],
          }),
          new TableCell({
            children: [new Paragraph(formatCurrency(item.unitPrice))],
          }),
          new TableCell({
            children: [
              new Paragraph(formatCurrency(item.quantity * item.unitPrice)),
            ],
          }),
        ],
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...dataRows],
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1 },
      bottom: { style: BorderStyle.SINGLE, size: 1 },
      left: { style: BorderStyle.SINGLE, size: 1 },
      right: { style: BorderStyle.SINGLE, size: 1 },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
      insideVertical: { style: BorderStyle.SINGLE, size: 1 },
    },
  });
}

function createSummaryTable(quote: Quote): Table {
  const rows: TableRow[] = [];

  // Subtotal
  rows.push(
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Subtotal:")],
          width: { size: 70, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [
            new Paragraph({
              text: formatCurrency(quote.calculations.subtotal),
              alignment: AlignmentType.RIGHT,
            }),
          ],
          width: { size: 30, type: WidthType.PERCENTAGE },
        }),
      ],
    })
  );

  // Descuentos por producto
  if (quote.calculations.itemsDiscount > 0) {
    rows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph("Descuentos por producto:")],
          }),
          new TableCell({
            children: [
              new Paragraph({
                text: `-${formatCurrency(quote.calculations.itemsDiscount)}`,
                alignment: AlignmentType.RIGHT,
              }),
            ],
          }),
        ],
      })
    );
  }

  // Descuento global
  if (quote.calculations.globalDiscount > 0) {
    rows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph("Descuento global:")],
          }),
          new TableCell({
            children: [
              new Paragraph({
                text: `-${formatCurrency(quote.calculations.globalDiscount)}`,
                alignment: AlignmentType.RIGHT,
              }),
            ],
          }),
        ],
      })
    );
  }

  // Subtotal sin IVA
  rows.push(
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Subtotal sin IVA:")],
        }),
        new TableCell({
          children: [
            new Paragraph({
              text: formatCurrency(quote.calculations.totalBeforeIVA),
              alignment: AlignmentType.RIGHT,
            }),
          ],
        }),
      ],
    })
  );

  // IVA
  rows.push(
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("IVA (16%):")],
        }),
        new TableCell({
          children: [
            new Paragraph({
              text: formatCurrency(quote.calculations.iva),
              alignment: AlignmentType.RIGHT,
            }),
          ],
        }),
      ],
    })
  );

  // Total
  rows.push(
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: "TOTAL:", bold: true })] })],
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text: formatCurrency(quote.calculations.total), bold: true })],
              alignment: AlignmentType.RIGHT,
            }),
          ],
        }),
      ],
    })
  );

  return new Table({
    width: { size: 50, type: WidthType.PERCENTAGE },
    rows,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1 },
      bottom: { style: BorderStyle.SINGLE, size: 1 },
      left: { style: BorderStyle.SINGLE, size: 1 },
      right: { style: BorderStyle.SINGLE, size: 1 },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
      insideVertical: { style: BorderStyle.SINGLE, size: 1 },
    },
  });
}
