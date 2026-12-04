"use client";

import { useState } from "react";
import { KingIntroVideo } from "./king-intro-video";

export function KingIdentPreview() {
  const [playing, setPlaying] = useState(true);
  const [error, setError] = useState(false);
  return <main className="bb-loader-preview">
    <h1>KING BURGER</h1>
    <KingIntroVideo playing={playing} loop onError={() => setError(true)}/>
    {error ? <p className="bb-loader-preview-error" role="status">Não foi possível abrir a animação. Atualize a página.</p> : null}
    <div className="bb-loader-preview-actions">
      <button type="button" onClick={() => setPlaying(value => !value)}>{playing ? "Pausar animação" : "Reproduzir animação"}</button>
      <a href="/">Ver entrada no site ↗</a>
    </div>
  </main>;
}
