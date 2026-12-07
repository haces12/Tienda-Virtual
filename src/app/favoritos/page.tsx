import type { Metadata } from "next";
import { Favorites } from "@/components/Favorites";

export const metadata: Metadata = {
  title: "Favoritos",
  description: "Las piezas que has guardado para más tarde.",
};

export default function FavoritesPage() {
  return <Favorites />;
}
