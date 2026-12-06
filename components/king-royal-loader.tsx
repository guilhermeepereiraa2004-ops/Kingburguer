'use client';

import {useEffect, useRef, useState, type ReactNode} from 'react';
import {kingHeroPhoto, kingHeroForeground, kingCrownBackdrop} from './king-reference-art';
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

    function finish() {
      if (stopped) return;
      stopped = true;
      const returnFocus = document.activeElement === skip.current;
      content.inert = false;
      root.style.overflow = previousOverflow;
      root.style.scrollbarGutter = previousGutter;
      setDone(true);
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
      const sceneReady = Promise.all([kingHeroPhoto, kingHeroForeground, kingCrownBackdrop].map(src => {
        const asset = new Image(); asset.src = src; return asset.decode();
      }));
      const opening = photo.current!.decode().then(async () => {
        if (stopped) return;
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
            {opacity: 0, backgroundPosition: '100% 50%'},
            {offset: .32, opacity: .85},
            {opacity: 0, backgroundPosition: '0% 50%'},
          ], 1720),
        ]);
      });
      async function revealName() {
        if (reduced) return;
        const fontReady = document.fonts.load('800 36px Poppins', 'King Burguer').catch(() => {});
        await Promise.race([fontReady, wait(170)]);
        await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        if (stopped) return;
        title.dataset.revealing = '';
        const words = title.querySelectorAll<HTMLElement>('.kr-word > span');
        await Promise.all(Array.from(words).flatMap(word => word.getAnimations().map(a => a.finished)));
      }
      async function prepareHero() {
        await revealName();
        if (stopped) return;
        // Use the existing hold after the words to paint the hero beneath the opaque curtain.
        content.dataset.sceneVisible = '';
        await sceneReady;
        await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      }
      const decoded = await Promise.race([
        Promise.all([opening, prepareHero(), sceneReady]).then(() => true),
        wait(3400).then(() => false),
      ]);
      if (stopped) return;
      if (!decoded) {finish(); return;}

      // Both breakpoints use the same photo coordinates. The SVG maps them into the actual
      // rendered burger, including letterboxing, the mobile crop and browser zoom.
      const backdrop = Array.from(content.querySelectorAll<SVGImageElement>('.ka-crown-backdrop'))
        .find(node => node.getBoundingClientRect().width > 0);
      const target = backdrop?.getBoundingClientRect();
      if (reduced || !target) {
        await play(veil.parentElement!, [{opacity: 1}, {opacity: 0}], 180);
        finish(); return;
      }

      const start = metal.getBoundingClientRect();
      flying = true;
      // Rasterize the reflection and photograph at landing size, then fly from the smaller lockup.
      Object.assign(metal.style, {position: 'fixed', left: `${target.left}px`, top: `${target.top}px`, width: `${target.width}px`});
      content.setAttribute('data-coronating', '');
      const scene = backdrop?.closest('.ka-art-shell');
      const hero = scene?.closest<HTMLElement>('.ka-hero');
      const lens = vignette.current!;
      const focusX = target.left + target.width / 2;
      const focusY = target.top + target.height;
      lens.style.setProperty('--kr-focus-x', `${focusX}px`);
      lens.style.setProperty('--kr-focus-y', `${focusY}px`);
      const bread = scene?.querySelector('.ka-bun-contact');
      const shadow = scene?.querySelector('.ka-rim-shadow');
      const contactEffects: Promise<Animation>[] = [];
      if (hero) {
        const bounds = hero.getBoundingClientRect();
        const origin = `${focusX - bounds.left}px ${focusY - bounds.top}px`;
        // Return to the measured frame before the crown starts its final descent.
        contactEffects.push(play(hero, [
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
        play(title, [{opacity: 1}, {opacity: 0, transform: 'translateY(4px) scale(1.045)', filter: 'blur(2px)'}], 550),
        play(veil, [{opacity: 1}, {opacity: 1, offset: .13, easing: 'ease-in-out'}, {opacity: 0}], 980, 'linear'),
        play(lens, [{opacity: 1}, {offset: .45, opacity: .9}, {opacity: 0}], landingDuration * firstContact),
        play(metal, crownFlight(start, target), landingDuration, 'linear'),
        play(light.parentElement!, [
          {transform: 'rotateY(0)'},
          {offset: .38, transform: 'rotateY(-13deg)'},
          {transform: 'rotateY(0)'},
        ], landingDuration * .56),
        play(light, [
          {backgroundPosition: '100% 50%', opacity: 0},
          {offset: .38, opacity: .85},
          {backgroundPosition: '0% 50%', opacity: 0},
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
        for (const property of ['position', 'left', 'top', 'width']) metal.style.removeProperty(property);
      }
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', resized);
      preference.removeEventListener('change', finish);
      content.removeAttribute('data-coronating');
      delete content.dataset.sceneVisible;
      content.inert = false;
      root.style.scrollbarGutter = previousGutter;
      root.style.overflow = previousOverflow;
    };
  }, [done, motion]);

  return <div className="kr-entrance" data-phase={done ? 'done' : 'opening'} data-motion={motion}>
    <link rel="preload" as="font" type="font/ttf" href="/fonts/poppins/poppins-800.ttf" crossOrigin="anonymous"/>
    <div ref={page} className="kr-page" data-finished={done || undefined}>{children}</div>
    {!done && <div className="kr-loader">
      <div className="kr-lens" aria-hidden="true" ref={vignette}/>
      <div className="kr-curtain" ref={curtain}/>
      <div className="kr-lockup" role="status">
        <span className="kr-crown-slot" aria-hidden="true">
          <span className="kr-crown" ref={crown}>
            <span className="kr-metal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={photo} src={crownSource} width="960" height="550" alt="" fetchPriority="high"/>
              <span className="kr-metal-light" ref={reflection} style={{maskImage: `url("${crownSource}")`}}/>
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
