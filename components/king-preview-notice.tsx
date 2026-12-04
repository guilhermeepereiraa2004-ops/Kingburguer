import { BrandLogo } from "./brand-logo";
import "@/app/king-burguer.css";
export function KingPreviewNotice() {
  return <main className="br-preview-notice"><a href="/" aria-label="King Burger, início"><BrandLogo/></a><span className="br-kicker">KING BURGER</span><h1>Esta é uma prévia<br/>do nosso cardápio.</h1><p>O atendimento e a administração ainda não estão disponíveis por aqui. Explore os sabores e monte o resumo dos seus favoritos.</p><a className="button primary" href="/#cardapio">Voltar ao cardápio →</a></main>;
}
