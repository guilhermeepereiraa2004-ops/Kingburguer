'use client';

import {useEffect, useRef, useState, type ReactNode} from 'react';
import {kingBunContact, kingCrownBackdrop} from './king-reference-art';
import {KingEntranceReady} from './king-entrance-ready';
import '@/app/king-royal-loader.css';

const crownSource = '/king-burguer/loader/hero-crown.webp';
const landingDuration = 2100;
const firstContact = .8;
const settleEase = 'cubic-bezier(.18,.65,.32,1)';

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

export function KingRoyalEntrance({children, motion = 'system'}: {children: ReactNode; motion?: 'system' | 'full'}) {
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
  const skip = useRef<HTMLButtonElement>(null);
  const dismiss = useRef<() => void>(() => {});

  useEffect(() => {
    if (done) return;
    const content = page.current!;
    const veil = curtain.current!;
    const title = name.current!;
    const metal = crown.current!;
    const light = reflection.current!;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousGutter = root.style.scrollbarGutter;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = motion === 'system' && preference.matches;
    const animations: Animation[] = [];
    const timers: number[] = [];
    let stopped = false;
    let flying = false;
    let camera: HTMLElement | null = null;

    function finish() {
      if (stopped) return;
      stopped = true;
      const returnFocus = document.activeElement === skip.current;
      delete content.dataset.brandOnly;
      content.inert = false;
      root.style.overflow = previousOverflow;
      root.style.scrollbarGutter = previousGutter;
      setDone(true);
      entrance.release();
      if (returnFocus) content.querySelector<HTMLElement>('.kg-brand')?.focus({preventScroll: true});
    }

    function wait(ms: number) {
      return new Promise<void>(resolve => timers.push(window.setTimeout(resolve, ms)));
    }

    function play(node: Element, frames: Keyframe[], duration: number, easing = 'ease-in-out') {
      const animation = node.animate(frames, {duration, easing, fill: 'forwards'});
      animations.push(animation);
      return animation.finished;
    }

    function resized() { if (flying) finish(); }
    function onKey(event: KeyboardEvent) { if (event.key === 'Escape') finish(); }

    async function run() {
      if ((location.hash && location.hash !== '#inicio') || window.scrollY > 5) {finish(); return;}
      content.inert = true;
      root.style.scrollbarGutter = 'stable';
      root.style.overflow = 'hidden';
      // Only the offscreen menu can skip layout. The hero must already have its
      // final geometry and paint layers when the name starts moving.
      const menu = content.querySelector<HTMLElement>('.kg-menu');
      if (!reduced && menu) {
        content.style.setProperty('--kr-menu-height', `${menu.offsetHeight}px`);
        content.dataset.brandOnly = '';
      }
      const heroPhoto = Array.from(content.querySelectorAll<HTMLImageElement>('.ka-photo-source'))
        .find(image => image.getClientRects().length);
      const contactImages = [kingBunContact, kingCrownBackdrop].map(src => {
        const asset = new Image(); asset.src = src; return asset.decode();
      });
      const assetsReady = Promise.all([
        heroPhoto?.decode(), ...contactImages, photo.current!.decode(),
        reduced ? undefined : document.fonts.load('800 36px "King Loader"', 'KING BURGUER').catch(() => {}),
      ]);
      async function revealCrown() {
        if (reduced) {
          metal.style.opacity = '1';
          await wait(160);
          return;
        }
        await Promise.all([
          play(metal, [
            {opacity: 0, translate: '0 -6px'},
            {opacity: 1, translate: '0 0'},
          ], 920, 'ease-in-out'),
          play(light, [
            {opacity: 0, transform: 'translateX(-66.6667%)'},
            {offset: .32, opacity: .85},
            {opacity: 0, transform: 'translateX(0)'},
          ], 1720),
        ]);
      }
      async function revealName() {
        if (reduced) return;
        // Let queued hydration work finish within the crown's existing opening light.
        if (window.requestIdleCallback) {
          await new Promise<void>(resolve => window.requestIdleCallback(() => resolve(), {timeout: 150}));
        }
        await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        if (stopped) return;
        title.dataset.revealing = '';
        const words = title.querySelectorAll<HTMLElement>('.kr-word > span');
        await Promise.all(Array.from(words).flatMap(word => word.getAnimations().map(a => a.finished)));
      }
      function stageFlight() {
        const backdrop = Array.from(content.querySelectorAll<SVGImageElement>('.ka-crown-backdrop'))
          .find(node => node.getBoundingClientRect().width > 0);
        if (!backdrop) return null;
        // Measure at rest. Stage the camera and the crown at their first flight poses
        // during the existing hold, so the moving frame only changes transforms.
        const target = backdrop.getBoundingClientRect();
        const path = crownFlight(metal.getBoundingClientRect(), target);
        const scene = backdrop.closest('.ka-art-shell');
        camera = scene?.closest<HTMLElement>('.ka-hero') ?? null;
        const bounds = camera?.getBoundingClientRect();
        const focusX = target.left + target.width / 2;
        const focusY = target.bottom;
        const origin = bounds ? `${focusX - bounds.left}px ${focusY - bounds.top}px` : 'center';
        flying = true;
        camera?.style.setProperty('--kr-camera-origin', origin);
        vignette.current!.style.setProperty('--kr-focus-x', `${focusX}px`);
        vignette.current!.style.setProperty('--kr-focus-y', `${focusY}px`);
        Object.assign(metal.style, {position: 'fixed', left: `${target.left}px`, top: `${target.top}px`,
          width: `${target.width}px`, transform: path[0].transform});
        content.dataset.landingReady = '';
        return {path, scene, origin};
      }
      const flight = reduced ? null : stageFlight();
      content.dataset.sceneVisible = '';
      // The timeout covers loading only. A late photo must not cut off the name
      // or the flight once playback has started.
      const ready = await Promise.race([assetsReady.then(() => true), wait(8000).then(() => false)]);
      if (stopped) return;
      if (!ready) {finish(); return;}
      await Promise.all([revealCrown(), revealName()]);
      if (stopped) return;
      if (!flight) {
        await play(veil.parentElement!, [{opacity: 1}, {opacity: 0}], 180);
        finish(); return;
      }
      content.setAttribute('data-coronating', '');
      const lens = vignette.current!;
      const {path, scene, origin} = flight;
      const bread = scene?.querySelector('.ka-bun-contact');
      const shadow = scene?.querySelector('.ka-rim-shadow');
      const contactEffects: Promise<Animation>[] = [];
      if (camera) {
        // Return to the measured frame before the crown starts its final descent.
        contactEffects.push(play(camera, [
          {scale: '1.105', transformOrigin: origin},
          {scale: '1', transformOrigin: origin},
        ], landingDuration * .5, 'cubic-bezier(.26,.25,.23,1)'));
      }
      if (bread && shadow) {
        contactEffects.push(
          play(bread, [
            {transform: 'scaleY(1.04)'},
            {offset: firstContact, transform: 'scaleY(1.04)', easing: settleEase},
            {transform: 'scaleY(1)'},
          ], landingDuration, 'linear'),
          play(shadow, [
            {opacity: 0, strokeWidth: '25px', transform: 'translateY(9px)'},
            {offset: .5, opacity: .12, strokeWidth: '22px', transform: 'translateY(8px)'},
            {offset: firstContact, opacity: .43, strokeWidth: '12px', transform: 'translateY(3px)'},
            // The original food photo already contains the final contact shadow.
            {opacity: 0, strokeWidth: '6px', transform: 'translateY(0px)'},
          ], landingDuration, 'linear'),
        );
      }
      await Promise.all([
        play(title, [{opacity: 1}, {opacity: 0, transform: 'translateY(4px) scale(1.045)'}], 550),
        play(veil, [{opacity: 1}, {opacity: 1, offset: .13, easing: 'ease-in-out'}, {opacity: 0}], 980, 'linear'),
        play(lens, [{opacity: 1}, {offset: .45, opacity: .9}, {opacity: 0}], landingDuration * firstContact),
        play(metal, path, landingDuration, 'linear'),
        play(photo.current!.parentElement!, [
          {transform: 'rotateY(0)'},
          {offset: .38, transform: 'rotateY(-13deg)'},
          {transform: 'rotateY(0)'},
        ], landingDuration * .56),
        play(light, [
          {transform: 'translateX(-66.6667%)', opacity: 0},
          {offset: .38, opacity: .85},
          {transform: 'translateX(0)', opacity: 0},
        ], landingDuration * .64),
        ...contactEffects,
      ]);
      finish();
    }

    dismiss.current = finish;
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', resized);
    if (motion === 'system') preference.addEventListener('change', finish);
    void run().catch(finish);
    return () => {
      stopped = true;
      delete title.dataset.revealing;
      timers.forEach(clearTimeout);
      animations.forEach(animation => animation.cancel());
      if (flying) {
        for (const property of ['position', 'left', 'top', 'width', 'transform']) metal.style.removeProperty(property);
        camera?.style.removeProperty('--kr-camera-origin');
      }
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', resized);
      preference.removeEventListener('change', finish);
      content.removeAttribute('data-coronating');
      delete content.dataset.sceneVisible;
      delete content.dataset.landingReady;
      delete content.dataset.brandOnly;
      content.style.removeProperty('--kr-menu-height');
      content.inert = false;
      root.style.scrollbarGutter = previousGutter;
      root.style.overflow = previousOverflow;
    };
  }, [done, motion, entrance]);

  return <div className="kr-entrance" data-phase={done ? 'done' : 'opening'} data-motion={motion}>
    <link rel="preload" as="font" type="font/woff2" href="/fonts/poppins/king-loader-v1.woff2" crossOrigin="anonymous"/>
    <div ref={page} className="kr-page" data-finished={done || undefined}><KingEntranceReady.Provider value={entrance.ready}>{children}</KingEntranceReady.Provider></div>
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
      <button className="kr-skip" ref={skip} onClick={() => dismiss.current()}>Pular abertura</button>
    </div>}
    <noscript><style>{'.kr-loader{display:none!important}'}</style></noscript>
  </div>;
}
