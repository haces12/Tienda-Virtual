import { Hero } from "@/components/Hero";
import { CategoryRail } from "@/components/CategoryRail";
import { Catalog } from "@/components/Catalog";
import { EditorialBlocks } from "@/components/EditorialBlocks";
import { Assurance } from "@/components/Assurance";

export default function Home() {
  return (
    <>
      <Hero />
      <CategoryRail />
      <Catalog />
      <EditorialBlocks />
      <div className="mt-20">
        <Assurance />
      </div>
    </>
  );
}
