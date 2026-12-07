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

export const metadata: Metadata = {
  title: {
    default: "Vitrina · Ropa, relojes y accesorios",
    template: "%s · Vitrina",
  },
  description:
    "Ropa de mujer y hombre, relojes, accesorios y tecnología elegidos uno a uno. Envío gratis desde $50 y 30 días para devolver.",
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
