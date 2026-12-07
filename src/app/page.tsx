import { Hero } from "@/components/Hero";
import { CategoryRail } from "@/components/CategoryRail";
import { Catalog } from "@/components/Catalog";
import { Lookbook } from "@/components/Lookbook";
import { EditorialBlocks } from "@/components/EditorialBlocks";
import { Assurance } from "@/components/Assurance";
import { ClosingFilm } from "@/components/ClosingFilm";

export default function Home() {
  return (
    <>
      <Hero />
      <CategoryRail />
      <Lookbook />
      <Catalog />
      <EditorialBlocks />
      <div className="mt-20">
        <Assurance />
      </div>
      <ClosingFilm />
    </>
  );
}
