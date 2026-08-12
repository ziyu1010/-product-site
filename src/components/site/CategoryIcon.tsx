import { CookingPot, Coffee, Flame, SprayCan, Apple, Sofa, Plug, Package } from "lucide-react";
import { getCategoryIconKey } from "@/lib/utils/category-icon";

export function CategoryIcon({
  category,
  className,
}: {
  category: { name: string; slug: string };
  className?: string;
}) {
  switch (getCategoryIconKey(category)) {
    case "pot":
      return <CookingPot className={className} />;
    case "cup":
      return <Coffee className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "spray":
      return <SprayCan className={className} />;
    case "apple":
      return <Apple className={className} />;
    case "sofa":
      return <Sofa className={className} />;
    case "appliance":
      return <Plug className={className} />;
    default:
      return <Package className={className} />;
  }
}
