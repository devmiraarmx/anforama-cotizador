import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anforama - Generador de Cotizaciones",
  description: "Sistema de generación de cotizaciones profesionales para Anforama",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
