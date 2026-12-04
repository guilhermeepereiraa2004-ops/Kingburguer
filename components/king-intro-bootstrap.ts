import variants from "@/data/king-intro-videos.json";
import { selectKingIntroSource } from '@/domain/king-intro-source';

const sources = variants;
export const kingIntroPlaybackRate = 1;

// Runs while the HTML parser reaches the video, before React downloads/hydrates.
// React later adopts this same element and playback position without reloading.
export const kingIntroBootstrap = `(()=>{
  const root=document.currentScript?.parentElement;
  const clip=root?.querySelector('video');
  if(!clip||!clip.autoplay||clip.dataset.earlyStart)return;
  const sources=${JSON.stringify(sources)};
  const next=(${selectKingIntroSource.toString()})(sources,innerWidth,innerHeight,devicePixelRatio);
  clip.dataset.earlyStart='true';
  clip.defaultMuted=true;
  clip.muted=true;
  clip.defaultPlaybackRate=${kingIntroPlaybackRate};
  clip.playbackRate=${kingIntroPlaybackRate};
  const reveal=()=>{if(clip.readyState>=2)root.setAttribute('data-ready','true')};
  clip.addEventListener('loadeddata',reveal,{once:true});
  clip.addEventListener('playing',reveal,{once:true});
  clip.src=next.src;
  const playback=clip.play();
  if(playback)playback.catch(()=>{});
})();`;
