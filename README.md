# Anforama - Generador de Cotizaciones

Sistema profesional de generación de cotizaciones para Anforama, desarrollado con Next.js 14, TypeScript y Tailwind CSS.

## Características

- ✅ Autenticación simple con usuario y contraseña
- ✅ Integración con Shopify Admin API (1200+ productos)
- ✅ Buscador inteligente en tiempo real por nombre o SKU
- ✅ Sistema de productos favoritos con localStorage
- ✅ Gestión completa de cotizaciones con cálculos automáticos
- ✅ Sistema de folios semanales automático
- ✅ Exportación a PDF y DOCX profesionales
- ✅ Diseño responsive y profesional
- ✅ Desglose de IVA y descuentos

## Stack Tecnológico

- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS
- **Componentes UI**: shadcn/ui (Radix UI)
- **Generación PDF**: jsPDF + jspdf-autotable
- **Generación DOCX**: docx
- **Iconos**: Lucide React
- **Deploy**: Preparado para Vercel

## Requisitos Previos

- Node.js 18.x o superior
- npm o yarn
- Cuenta de Shopify con acceso a Admin API (opcional para desarrollo)

## Instalación

1. **Clonar el repositorio**

```bash
git clone <repository-url>
cd anforama-cotizador
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno**

Crear un archivo `.env.local` basado en `.env.example`:

```bash
cp .env.example .env.local
```

Editar `.env.local` con tus credenciales:

```env
# Autenticación
ADMIN_USERNAME=admin
ADMIN_PASSWORD=tu_contraseña_segura

# Shopify Integration (opcional para desarrollo)
SHOPIFY_STORE_URL=tu-tienda.myshopify.com
SHOPIFY_ADMIN_API_TOKEN=tu_token_admin_api

# Next.js
NODE_ENV=development
```

4. **Ejecutar en modo desarrollo**

```bash
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

## Configuración de Shopify

### Obtener credenciales de Shopify Admin API

1. Ir a tu panel de Shopify Admin
2. Navegar a **Settings > Apps and sales channels > Develop apps**
3. Crear una nueva app privada
4. En **Admin API**, configurar los siguientes permisos:
   - `read_products` (para leer productos)
5. Instalar la app y copiar el **Admin API access token**
6. La URL de tu tienda es: `tu-tienda.myshopify.com`

### Modo de desarrollo sin Shopify

Si no tienes acceso a Shopify, la aplicación incluye productos mock para desarrollo. La integración funcionará automáticamente con datos de prueba.

## Estructura del Proyecto

```
anforama-cotizador/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts      # Endpoint de login
│   │   │   └── logout/route.ts     # Endpoint de logout
│   │   └── shopify/
│   │       └── products/route.ts   # Endpoint de productos
│   ├── dashboard/
│   │   └── page.tsx                # Página principal del dashboard
│   ├── login/
│   │   └── page.tsx                # Página de login
│   ├── layout.tsx                  # Layout principal
│   ├── page.tsx                    # Página de inicio (redirect)
│   └── globals.css                 # Estilos globales
├── components/
│   ├── ui/                         # Componentes shadcn/ui
│   ├── ProductCard.tsx             # Card de producto
│   ├── ProductSearch.tsx           # Buscador de productos
│   ├── QuoteCalculations.tsx       # Resumen de cálculos
│   ├── QuoteForm.tsx               # Formulario de cotización
│   └── QuoteItemsList.tsx          # Lista de productos en cotización
├── lib/
│   ├── auth.ts                     # Utilidades de autenticación
│   ├── docx-generator.ts           # Generador de DOCX
│   ├── localStorage.ts             # Manejo de localStorage
│   ├── pdf-generator.ts            # Generador de PDF
│   ├── shopify.ts                  # Integración Shopify API
│   └── utils.ts                    # Utilidades generales
├── types/
│   └── index.ts                    # Tipos TypeScript
├── public/
│   └── logo-anforama.png           # Logo (placeholder)
├── .env.example                    # Ejemplo de variables de entorno
├── .env.local                      # Variables de entorno (no commitear)
├── .gitignore
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── README.md
├── tailwind.config.ts
└── tsconfig.json
```

## Uso

### 1. Iniciar Sesión

- Acceder a `/login`
- Ingresar credenciales configuradas en `.env.local`

### 2. Buscar Productos

- Usar el buscador para encontrar productos por nombre o SKU
- Los resultados se filtran en tiempo real
- Hacer clic en la estrella para marcar favoritos

### 3. Crear Cotización

1. Agregar productos a la cotización
2. Editar cantidades y precios unitarios según sea necesario
3. Completar los datos del cliente
4. Configurar información de entrega y pago
5. Aplicar descuentos si es necesario
6. El folio se genera automáticamente

### 4. Exportar Documentos

- **PDF**: Documento profesional no editable
- **DOCX**: Documento editable en Word

## Sistema de Folios

Los folios se generan automáticamente con el formato: `AASS-NNN`

- `AA`: Últimos 2 dígitos del año
- `SS`: Número de semana del año (01-52)
- `NNN`: Número correlativo (se reinicia cada semana)

**Ejemplos**:
- `2546-001`: Primera cotización de la semana 46 de 2025
- `2546-002`: Segunda cotización de la semana 46 de 2025
- `2547-001`: Primera cotización de la semana 47 de 2025

## Cálculos Financieros

### Importante sobre IVA

Los precios de Shopify **ya incluyen IVA (16%)**. La aplicación:

1. Muestra los precios con IVA incluido
2. Permite aplicar descuentos sobre el precio con IVA
3. Al final, desglosa el subtotal sin IVA y el IVA para transparencia

### Fórmulas de cálculo

```
Subtotal = Σ (Cantidad × Precio Unitario)
Total después de descuentos = Subtotal - Descuentos
Subtotal sin IVA = Total después de descuentos / 1.16
IVA = Total después de descuentos - Subtotal sin IVA
Total Final = Total después de descuentos
```

## Despliegue en Vercel

1. **Conectar repositorio**

```bash
vercel
```

2. **Configurar variables de entorno en Vercel**

En el dashboard de Vercel, agregar las mismas variables que en `.env.local`:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `SHOPIFY_STORE_URL`
- `SHOPIFY_ADMIN_API_TOKEN`

3. **Deploy**

```bash
vercel --prod
```

## Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build

# Iniciar en producción
npm start

# Linting
npm run lint
```

## Notas de Desarrollo

### Productos Mock

Si no hay conexión a Shopify, la aplicación genera 50 productos de prueba automáticamente para facilitar el desarrollo.

### localStorage

Los siguientes datos se guardan en localStorage:

- Productos favoritos
- Configuración de folios (semana actual y contador)

**No se guarda historial de cotizaciones** para mantener la aplicación simple.

### Sesiones

Las sesiones duran 24 horas y se manejan con cookies HTTP-only para mayor seguridad.

## Personalización

### Colores de marca

Los colores de Anforama están definidos en `tailwind.config.ts`:

```typescript
anforama: {
  turquoise: "#00BCD4",
  orange: "#FF9800",
}
```

### Logo

Reemplazar `/public/logo-anforama.png` con el logo real de la empresa.

## Soporte

Para reportar problemas o solicitar nuevas características, crear un issue en el repositorio.

## Licencia

Propiedad de Anforama. Todos los derechos reservados.
