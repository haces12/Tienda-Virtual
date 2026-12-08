import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Assurance } from "@/components/Assurance";
import { CategoryRail } from "@/components/CategoryRail";
import { SaleRow } from "@/components/SaleRow";
import { Lookbook } from "@/components/Lookbook";
import { StyleFinder } from "@/components/StyleFinder";
import { Catalog } from "@/components/Catalog";
import { EditorialBlocks } from "@/components/EditorialBlocks";
import { Faq } from "@/components/Faq";
import { ClosingFilm } from "@/components/ClosingFilm";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "text/markdown": "/llms.txt" } },
};

/* Orden en escritorio: el de abajo. En el móvil la colección sube justo después
   de las garantías, para no tener que pasar varias pantallas antes de ver productos. */
export default function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
      <div className="order-1 lg:order-none">
        <Assurance />
      </div>
      <div className="order-4 lg:order-none">
        <CategoryRail />
      </div>
      <div className="order-3 lg:order-none">
        <SaleRow />
      </div>
      <div className="order-5 lg:order-none">
        <Lookbook />
      </div>
      <div className="order-6 mt-16 lg:order-none lg:mt-24">
        <StyleFinder />
      </div>
      <div className="order-2 lg:order-none">
        <Catalog />
      </div>
      <div className="order-7 lg:order-none">
        <EditorialBlocks />
      </div>
      <div className="order-8 lg:order-none">
        <Faq />
      </div>
      <div className="order-9 lg:order-none">
        <ClosingFilm />
      </div>
    </div>
  );
}
