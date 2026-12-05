import "@/app/brand.css";
type BrandLogoProps = { variant?: "full" | "icon"; className?: string; decorative?: boolean; eager?: boolean; priority?: boolean };
export function BrandLogo({ variant = "full", className = "", decorative = false, eager = false, priority = false }: BrandLogoProps) {
  return <img className={`point-logo point-logo--${variant} king-logo ${className}`} src="/king-burguer/logo-instagram-lossless.webp" alt={decorative ? "" : "King Burger Petiscaria"} width={150} height={150} loading={eager || priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority ? "high" : undefined}/>;
}
