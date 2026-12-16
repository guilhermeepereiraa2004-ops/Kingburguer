'use client';

import {useEffect, useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {kingBunContact, kingCrownBackdrop} from './king-reference-art';
import {KingEntranceReady} from './king-entrance-ready';
import '@/app/king-royal-loader.css';

const crownSource = '/king-burguer/loader/hero-crown.webp';
const revealDuration = 1720;
const landingDuration = 2100;
const firstContact = .8;
const settleEase = 'cubic-bezier(.18,.65,.32,1)';
// Runs before the overlay is painted, while the browser can still restore the page.
const entrancePosition = `(() => {
  const key = 'king-entrance-position';
  const path = location.pathname + location.search;
  const navigation = performance.getEntriesByType('navigation')[0];
  let previous;
  try { previous = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch {}
  const restoring = navigation && ['reload', 'back_forward'].includes(navigation.type);
  const section = !restoring && location.hash && location.hash !== '#inicio';
  if (section) document.documentElement.dataset.kingIntroAnchor = location.hash.slice(1);
  else delete document.documentElement.dataset.kingIntroAnchor;
  const away = scrollY > 8 || (restoring && previous?.path === path && previous.top > 8);
  if (section || away) document.documentElement.dataset.kingIntro = 'skip';
  else delete document.documentElement.dataset.kingIntro;
  addEventListener('pagehide', () => {
    try { sessionStorage.setItem(key, JSON.stringify({path, top: scrollY})); } catch {}
  }, {once: true});
})();`;

function crownFlight(start: DOMRect, target: DOMRect): Keyframe[] {
  const startScale = start.width / target.width;
  const dx = start.left + start.width / 2 - target.left - target.width / 2;
  const dy = start.top + start.height / 2 - target.top - target.height / 2;
  const clearance = Math.max(0, Math.min(target.top - 8, target.height * .32, 56));
  // A slightly lower right rim touches first. The metal stays rigid as the bread yields.
  const contactGap = Math.min(clearance, target.width * .015);
  const pose = (height: number, tilt: number) =>
    `translate(0px,${-height}px) rotate(${tilt}deg) scale(1)`;
  return [
    {offset: 0, transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(${startScale})`, easing: 'cubic-bezier(.38,0,.23,1)'},
    {offset: .5, transform: pose(clearance, 1.35), easing: 'cubic-bezier(.36,0,.60,.76)'},
    {offset: firstContact, transform: pose(contactGap, 1.15), easing: settleEase},
    {offset: 1, transform: pose(0, 0)},
  ];
}

export function KingRoyalEntrance({children}: {children: ReactNode}) {
  const [done, setDone] = useState(false);
  const [entrance] = useState(() => {
    let release!: () => void;
    const ready = new Promise<void>(resolve => { release = resolve; });
    return {ready, release};
  });
  const page = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const vignette = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const crown = useRef<HTMLSpanElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const reflection = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (done || document.documentElement.dataset.kingIntro === 'skip') return;
    const content = page.current!;
    content.inert = true;
    return () => { content.inert = false; };
  }, [done]);

  useEffect(() => {
    if (done) {
      entrance.release();
      // Only an explicit incoming section link may scroll after skipping the intro.
      // History/reload fragments belong to the browser's restored position, and
      // a completed crown flight must leave the customer at the hero.
      const anchor = document.documentElement.dataset.kingIntroAnchor;
      delete document.documentElement.dataset.kingIntroAnchor;
      if (document.documentElement.dataset.kingIntro === 'skip' && anchor && location.hash === '#' + anchor) {
        document.getElementById(anchor)?.scrollIntoView({behavior: 'instant'});
      }
      return;
    }
    if (document.documentElement.dataset.kingIntro === 'skip' || window.scrollY > 8) {
      queueMicrotask(() => setDone(true));
      return;
    }
    const content = page.current!;
    const veil = curtain.current!;
    const title = name.current!;
    const metal = crown.current!;
    const light = reflection.current!;
    const cues: {animation: Animation; offset: number}[] = [];
    let stopped = false;
    let camera: HTMLElement | null = null;
    let restage: (() => void) | undefined;
    let trajectory: Animation | undefined;
    let resizeFrame = 0;

    function finish() {
      if (stopped) return;
      stopped = true;
      setDone(true);
    }

    function resized() {
      if (!restage || resizeFrame || stopped) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        if (!stopped) restage?.();
      });
    }

    async function run() {
      content.dataset.sceneVisible = '';
      async function decodeHero() {
        const visible = () => Array.from(content.querySelectorAll<HTMLImageElement>('.ka-photo-source'))
          .find(image => image.getClientRects().length);
        let image = visible();
        while (image && !stopped) {
          const src = image.currentSrc;
          try {await image.decode(); return;}
          catch (error) {
            const next = visible();
            if (next === image && next.currentSrc === src) throw error;
            image = next;
          }
        }
      }
      const contactImages = [kingBunContact, kingCrownBackdrop].map(src => {
        const asset = new Image(); asset.src = src; return asset.decode();
      });
      const assetsReady = Promise.all([decodeHero(), ...contactImages, photo.current!.decode()]);
      function stageFlight() {
        // During a resize the camera may already be zoomed. Read the landing
        // point at its resting scale, then restore the zoom before painting.
        camera?.style.setProperty('scale', '1', 'important');
        const backdrop = Array.from(content.querySelectorAll<SVGImageElement>('.ka-crown-backdrop'))
          .find(node => node.getBoundingClientRect().width > 0);
        if (!backdrop) {camera?.style.removeProperty('scale'); return null;}
        // Measure at rest. Stage the camera and the crown at their first flight poses
        // during the existing hold, so the moving frame only changes transforms.
        const target = backdrop.getBoundingClientRect();
        const path = crownFlight(metal.parentElement!.getBoundingClientRect(), target);
        const scene = backdrop.closest('.ka-art-shell');
        camera = scene?.closest<HTMLElement>('.ka-hero') ?? null;
        const bounds = camera?.getBoundingClientRect();
        camera?.style.removeProperty('scale');
        const focusX = target.left + target.width / 2;
        const focusY = target.bottom;
        const origin = bounds ? `${focusX - bounds.left}px ${focusY - bounds.top}px` : 'center';
        if (camera) camera.style.transformOrigin = origin;
        vignette.current!.style.setProperty('--kr-focus-x', `${focusX}px`);
        vignette.current!.style.setProperty('--kr-focus-y', `${focusY}px`);
        Object.assign(metal.style, {position: 'fixed', left: `${target.left}px`, top: `${target.top}px`,
          width: `${target.width}px`, transform: path[0].transform});
        content.dataset.landingReady = '';
        return {path, scene};
      }
      let flight = stageFlight();
      if (flight) restage = () => {
        const next = stageFlight();
        if (!next) return;
        (trajectory?.effect as KeyframeEffect | undefined)?.setKeyframes(next.path);
        if (flight?.scene !== next.scene) {
          for (const {animation} of cues) {
            const effect = animation.effect as KeyframeEffect;
            for (const layer of ['ka-bun-contact', 'ka-rim-shadow']) {
              if (effect.target?.classList.contains(layer)) effect.target = next.scene?.querySelector('.'+layer) ?? null;
            }
          }
        }
        flight = next;
      };
      await assetsReady;
      if (stopped) return;
      if (!flight) { finish(); return; }
      // Build the whole sequence before the reveal. All layers share a native
      // clock, so the moving crown never waits for a JS handoff at takeoff.
      function cue(node: Element, frames: Keyframe[], duration: number, easing = 'ease-in-out', offset = revealDuration) {
        const effect = new KeyframeEffect(node, frames, {duration, easing, fill: 'forwards'});
        const animation = new Animation(effect, document.timeline);
        cues.push({animation, offset});
        return animation;
      }
      cue(metal, [{opacity: 0, translate: '0 -6px'}, {opacity: 1, translate: '0 0'}], 920, 'ease-in-out', 0);
      const reveal = cue(light, [
        {opacity: 0, transform: 'translateX(-66.6667%)'},
        {offset: .32, opacity: .85},
        {opacity: 0, transform: 'translateX(0)'},
      ], revealDuration, 'ease-in-out', 0);
      const lens = vignette.current!;
      const {path, scene} = flight;
      const bread = scene?.querySelector('.ka-bun-contact');
      const shadow = scene?.querySelector('.ka-rim-shadow');
      if (camera) {
        // Return to the measured frame before the crown starts its final descent.
        cue(camera, [
          {scale: '1.105'},
          {scale: '1'},
        ], landingDuration * .5, 'cubic-bezier(.26,.25,.23,1)');
      }
      if (bread && shadow) {
        cue(bread, [
          {transform: 'scaleY(1.04)'},
          {offset: firstContact, transform: 'scaleY(1.04)', easing: settleEase},
          {transform: 'scaleY(1)'},
        ], landingDuration, 'linear');
        cue(shadow, [
          {opacity: 0},
          {offset: .2, opacity: 0},
          {offset: .5, opacity: .12},
          {offset: firstContact, opacity: .43},
          // The original food photo already contains the final contact shadow.
          {opacity: 0},
        ], landingDuration, 'linear');
      }
      trajectory = cue(metal, path, landingDuration, 'linear');
      cue(title, [{opacity: 1}, {opacity: 0, transform: 'translateY(4px) scale(1.045)'}], 550);
      cue(veil, [{opacity: 1}, {opacity: 1, offset: .13, easing: 'ease-in-out'}, {opacity: 0}], 980, 'linear');
      cue(lens, [{opacity: 1}, {offset: .45, opacity: .9}, {opacity: 0}], landingDuration * firstContact);
      cue(photo.current!.parentElement!, [
        {transform: 'rotateY(0)'},
        {offset: .38, transform: 'rotateY(-13deg)'},
        {transform: 'rotateY(0)'},
      ], landingDuration * .56);
      cue(light, [
        {transform: 'translateX(-66.6667%)', opacity: 0},
        {offset: .38, opacity: .85},
        {transform: 'translateX(0)', opacity: 0},
      ], landingDuration * .64);

      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      if (stopped) return;
      title.dataset.lit = '';
      const start = Number(document.timeline.currentTime);
      for (const {animation, offset} of cues) animation.startTime = start + offset;
      await reveal.finished;
      if (stopped) return;
      content.dataset.coronating = '';
      await trajectory.finished;
      finish();
    }

    window.addEventListener('resize', resized);
    void run().catch(finish);
    return () => {
      stopped = true;
      cancelAnimationFrame(resizeFrame);
      delete title.dataset.lit;
      cues.forEach(({animation}) => animation.cancel());
      if (camera) {
        for (const property of ['position', 'left', 'top', 'width', 'transform']) metal.style.removeProperty(property);
        camera.style.removeProperty('transform-origin');
      }
      window.removeEventListener('resize', resized);
      content.removeAttribute('data-coronating');
      delete content.dataset.sceneVisible;
      delete content.dataset.landingReady;
    };
  }, [done, entrance]);

  return <div className="kr-entrance" data-phase={done ? 'done' : 'opening'}>
    <script dangerouslySetInnerHTML={{__html: entrancePosition}}/>
    <link rel="preload" as="font" type="font/woff2" href="/fonts/poppins/king-loader-v1.woff2" crossOrigin="anonymous"/>
    {!done && <div className="kr-loader">
      <div className="kr-lens" aria-hidden="true" ref={vignette}/>
      <div className="kr-curtain" ref={curtain}/>
      <div className="kr-lockup" role="status">
        <span className="kr-crown-slot" aria-hidden="true">
          <span className="kr-crown" ref={crown}>
            <span className="kr-metal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={photo} src={crownSource} width="960" height="550" alt="" fetchPriority="high"/>
              <span className="kr-metal-mask" style={{maskImage: `url("${crownSource}")`}}>
                <span className="kr-metal-light" ref={reflection}/>
              </span>
            </span>
          </span>
        </span>
        <span className="kr-name" ref={name}>
          <span className="kr-word"><span>King<span className="kr-word-light" aria-hidden="true">King</span></span></span>{' '}
          <span className="kr-word"><span>Burguer<span className="kr-word-light" aria-hidden="true">Burguer</span></span></span>
        </span>
      </div>
    </div>}
    <div ref={page} className="kr-page" data-finished={done || undefined}><KingEntranceReady.Provider value={entrance.ready}>{children}</KingEntranceReady.Provider></div>
    <noscript><style>{'.kr-loader{display:none!important}'}</style></noscript>
  </div>;
}
