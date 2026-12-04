import KingStorefront from "./king-storefront";
import type { IntroFont } from "./intro-fonts";
export default function Storefront({ introPreview = false, introFont = "anton" }: { fontVariant?: "atual" | "poppins"; introPreview?: boolean; introFont?: IntroFont }) {
  return <KingStorefront introPreview={introPreview} introFont={introFont}/>;
}
