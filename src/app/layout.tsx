import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { getProducts } from "@/data/products";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { QuickView } from "@/components/QuickView";
import { AddedToast } from "@/components/AddedToast";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  display: "swap",
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

// Dirección pública de la tienda (GitHub Pages), para enlaces canónicos y vistas previas
const SITE_URL = `${process.env.SITE_ORIGIN ?? "https://haces12.github.io"}${process.env.PAGES_BASE_PATH ?? ""}/`;
const DESCRIPTION =
  "Ropa de mujer y hombre, relojes, accesorios y tecnología elegidos uno a uno. Envío gratis desde $50 y 30 días para devolver.";
const SHARE_IMAGE = {
  url: "https://images.unsplash.com/photo-1654536118851-7dc3b1875f7e?auto=format&fit=crop&w=1200&h=630&q=80",
  width: 1200,
  height: 630,
  alt: "Mujer con abrigo negro largo caminando sobre un suelo de damero",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Vitrina · Ropa, relojes y accesorios",
    template: "%s · Vitrina",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Vitrina",
    title: "Vitrina · Ropa, relojes y accesorios",
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vitrina · Ropa, relojes y accesorios",
    description: DESCRIPTION,
    images: [SHARE_IMAGE.url],
  },
};

// Quién es la tienda, para buscadores y asistentes
const storeJsonLd = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: "Vitrina",
  url: SITE_URL,
  description: DESCRIPTION,
  hasMerchantReturnPolicy: {
    "@type": "MerchantReturnPolicy",
    merchantReturnDays: 30,
    returnFees: "https://schema.org/FreeReturn",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f2ee" },
    { media: "(prefers-color-scheme: dark)", color: "#101512" },
  ],
};

// Se ejecuta antes de pintar para que el tema elegido no parpadee al cargar
const themeScript = `(function(){try{var t=localStorage.getItem('vitrina.theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}})()`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const products = await getProducts();

  return (
    <html lang="es" className={`${bodoni.variable} ${hanken.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-dvh">
        <Providers products={products}>
          <a
            href="#contenido"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-on-ink"
          >
            Ir al contenido
          </a>
          <Header />
          <main id="contenido">{children}</main>
          <Footer />
          <CartDrawer />
          <QuickView />
          <AddedToast />
        </Providers>
      </body>
    </html>
  );
}
