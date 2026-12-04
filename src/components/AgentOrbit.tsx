"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { site } from "@/content/site";
import { PAGE_LOADER_FLAG } from "@/lib/loaderFlag";

// The home page intro. A flat row of agent cards pops in at the centre,
// curls into a ring and spins, then opens into a wide ellipse that keeps
// turning slowly behind the hero. One requestAnimationFrame loop writes every
// style straight to the elements: no React state changes per frame.
//
// The intro plays every time the home page is shown: on every full load (the
// layout's pre-paint script puts `orbit-intro` on <html>) and on every client
// side navigation back to it (this component puts <html> back in that state
// before paint, see the layout effect). Each mount starts from 0s. With
// reduced motion the cards rest still in the ellipse instead. The hero is held
// hidden until `hero-revealed` lands on <html>, which this component adds at
// 2.1s.

const { orbit } = site;

// Ten cards: the five heads repeated in order, so no head sits next to itself,
// across the seam of the ring included. Phones (under 600px) use only the
// first five, one of each head, so each card is big enough to read.
const N = 10;
const N_PHONE = orbit.agents.length;
const CARDS = Array.from(
  { length: N },
  (_, i) => orbit.agents[i % orbit.agents.length],
);

// Small fixed variations so the ring looks organic. Blended in with the curl.
const SIZE_VAR = [0.94, 1.06, 0.9, 1.04, 1, 1.08, 0.92, 1.02, 0.96, 1.0];
const RADIUS_VAR = [1.03, 0.97, 1.04, 0.98, 1, 0.96, 1.03, 0.99, 1.02, 1.0];

// Timeline, in seconds.
const WORD_STAGGER = 0.08;
const WORD_IN = 0.4;
// The byline starts 0.16s after the last big line, rising 8px with no blur.
const BYLINE_AFTER = 0.16;
const BYLINE_RISE = 8;
const BYLINE_GAP = 18; // px between the row and the byline in the flat row
const BYLINE_MIN_PX = 10; // the byline never renders smaller than this
const POP_START = 0.05;
const POP_STEP = 0.06;
const POP_DUR = 0.35;
const CURL_START = 0.75;
const CURL_DUR = 0.8;
const SPIN_START = 0.95;
const SPIN_FULL = 1.6;
const SKIP_TO = 1.9;
const WORDS_OUT_START = 1.85;
const WORDS_OUT_END = 2.35;
const OPEN_START = 1.95;
const OPEN_DUR = 0.9;
const REVEAL_AT = 2.1;
const INTRO_END = 3.0;
// Any t past every phase: the resting state.
const REST = 10;

const SPIN_MAX = 1.1; // rad/s
const SPIN_REST = SPIN_MAX * 0.12;
const LABEL_MIN = 96; // px: narrower cards hide their role label

// Phones only (viewport under 600px). Desktop never reads these.
const PHONE_MAX = 600;
const PHONE_RING_CARD = 0.85; // ring card size, × R
const PHONE_WORDS_FILL = 0.86; // widest big line, × viewport width
const PHONE_EDGE_X = 12; // px kept clear left and right in the final ellipse
const PHONE_EDGE_Y = 80; // px kept clear top and bottom (header, pill)
const PHONE_FINAL_SCALE = 0.7; // final card size, × ring size
const PHONE_FINAL_OPACITY = 0.28;

// The intro text is anchored at the viewport centre by its top middle point;
// the frame loop writes the vertical offset as a transform from there. Set
// inline as well as in globals.css, so a stale or missing stylesheet cannot
// throw the text off screen.
const TEXT_ANCHOR: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "50%",
  transformOrigin: "50% 0",
};

// Background drift during the spin: the site's near black, a dark plum, a
// dark green, and back.
const INK: Rgb = [10, 10, 12];
const PLUM: Rgb = [27, 14, 29];
const GREEN: Rgb = [10, 25, 18];
const BG_KEYS: [number, Rgb][] = [
  [1.05, INK],
  [1.8, PLUM],
  [2.3, GREEN],
  [INTRO_END, INK],
];

type Rgb = [number, number, number];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
// Slight overshoot.
const easeOutBack = (t: number) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function spinSpeed(t: number): number {
  if (t < SPIN_START) return 0;
  if (t < SPIN_FULL) {
    return SPIN_MAX * easeInOutSine((t - SPIN_START) / (SPIN_FULL - SPIN_START));
  }
  if (t < OPEN_START) return SPIN_MAX;
  return lerp(SPIN_MAX, SPIN_REST, easeInOutCubic(clamp01((t - OPEN_START) / OPEN_DUR)));
}

function backgroundAt(t: number): string {
  let c: Rgb = INK;
  for (let k = 0; k < BG_KEYS.length - 1; k++) {
    const [t0, a] = BG_KEYS[k];
    const [t1, b] = BG_KEYS[k + 1];
    if (t >= t0 && t < t1) {
      const u = easeInOutSine((t - t0) / (t1 - t0));
      c = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
      break;
    }
  }
  return `rgb(${c[0].toFixed(1)}, ${c[1].toFixed(1)}, ${c[2].toFixed(1)})`;
}

export default function AgentOrbit() {
  const layerRef = useRef<HTMLDivElement>(null);
  const aboveRef = useRef<HTMLDivElement>(null);
  const bylineRef = useRef<HTMLSpanElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mountedRef = useRef(false);

  // Before paint, put <html> in the same state a full home load starts in, so
  // a client side navigation back here replays the intro with the hero hidden
  // from the first frame. A no-op on full loads (the layout script did it).
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.classList.remove("hero-revealed");
    root.classList.add("orbit-intro", "loader-done");
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    const above = aboveRef.current;
    const byline = bylineRef.current;
    if (!layer || !above || !byline) return;
    mountedRef.current = true;
    let active = true; // this mount only; a remount gets its own

    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Every mount plays the intro from the start, unless motion is reduced.
    const intro = !reduced;

    // Clear what an earlier run may have left on the text, then show or hide it.
    for (const el of [above, byline]) {
      el.style.visibility = "";
      el.style.display = intro ? "" : "none";
    }

    if (intro) {
      // Read only by the loader on the other pages, so a later full load of
      // one of them skips its loader, as it always has after this intro.
      try {
        sessionStorage.setItem(PAGE_LOADER_FLAG, "1");
      } catch {
        // private mode etc.: nothing to remember
      }
    }

    const words = wordRefs.current;
    const cards = cardRefs.current;
    const labels = labelRefs.current;
    const labelOn: boolean[] = cards.map(() => false);

    // Viewport and text sizes, measured on start and on resize, never inside
    // the frame (reading layout there would force a reflow per frame). Offset
    // sizes ignore transforms, so these are the unscaled sizes.
    let vw = layer.clientWidth;
    let vh = layer.clientHeight;
    let bigW = 0;
    let bigH = 0;
    let byW = 0;
    let byH = 0;
    let byFont = 11;
    const measure = () => {
      vw = layer.clientWidth;
      vh = layer.clientHeight;
      // Phones: size the big lines so the widest fills 86% of the width.
      // Same font, weight and line height; desktop keeps the CSS size.
      for (const word of words) if (word) word.style.fontSize = "";
      if (vw < PHONE_MAX && words[0]) {
        const base = parseFloat(getComputedStyle(words[0]).fontSize);
        const widest = Math.max(...words.map((word) => word?.offsetWidth ?? 0));
        if (base > 0 && widest > 0) {
          const size = `${((base * PHONE_WORDS_FILL * vw) / widest).toFixed(2)}px`;
          for (const word of words) if (word) word.style.fontSize = size;
        }
      }
      bigW = above.offsetWidth;
      bigH = above.offsetHeight;
      byW = byline.offsetWidth;
      byH = byline.offsetHeight;
      byFont = parseFloat(getComputedStyle(byline).fontSize) || 11;
    };
    measure();
    document.fonts?.ready.then(() => active && measure());

    let angle = 0;
    let revealed = !intro;
    let wordsDone = !intro;
    let bgDone = !intro;

    const cardOn: boolean[] = cards.map(() => true);

    const draw = (t: number, fade: number) => {
      const small = vw < PHONE_MAX;
      const n = small ? N_PHONE : N; // cards in play
      const R = Math.min(vw, vh) * (small ? 0.3 : 0.27);
      const ringSize = R * (small ? PHONE_RING_CARD : 0.66);
      const rowSize = Math.min((vw - 48) / n / 1.12, 80);
      const rowGap = rowSize * 1.12;
      const ringGap = (2 * Math.PI * R) / n;

      const p = easeInOutCubic(clamp01((t - CURL_START) / CURL_DUR));
      const q = easeInOutCubic(clamp01((t - OPEN_START) / OPEN_DUR));
      const gap = lerp(rowGap, ringGap, p);
      const finalScale = small ? PHONE_FINAL_SCALE : 0.8;
      let radiusX = vw * 0.41;
      let radiusY = vh * 0.4;
      if (small) {
        // Every card fully on screen: the largest final card, pushed out by
        // the largest radius variation, still clears the edges.
        let sizeMax = 0;
        let radiusMax = 0;
        for (let i = 0; i < n; i++) {
          sizeMax = Math.max(sizeMax, SIZE_VAR[i]);
          radiusMax = Math.max(radiusMax, RADIUS_VAR[i]);
        }
        const finalW = ringSize * sizeMax * finalScale;
        const finalH = finalW * 1.1;
        radiusX = Math.max(0, vw / 2 - finalW / 2 - PHONE_EDGE_X) / radiusMax;
        radiusY = Math.max(0, vh / 2 - finalH / 2 - PHONE_EDGE_Y) / radiusMax;
      }
      const stretchX = lerp(1, radiusX / R, q);
      const stretchY = lerp(1, radiusY / R, q);
      const shrink = lerp(1, finalScale, q);
      const dim = lerp(1, small ? PHONE_FINAL_OPACITY : 0.5, q);
      const mid = (n - 1) / 2;

      // Flat row layout: the big lines, the row and the byline are centred
      // together, from the top of the first big line to the bottom of the
      // byline, which puts the row below the viewport centre. The offset is
      // blended back to 0 by the curl, so the ring lands centred as before.
      const rowH = rowSize * 1.1;
      const wordGap = Math.max(12, rowSize * 0.25); // big lines to the row
      const rowGroupGap = wordGap + rowH + BYLINE_GAP; // big lines to byline
      const groupH = bigH + rowGroupGap + byH;
      const rowOffsetY = intro ? -groupH / 2 + bigH + wordGap + rowH / 2 : 0;
      const rowShift = rowOffsetY * (1 - p);

      for (let i = 0; i < N; i++) {
        const card = cards[i];
        if (!card) continue;
        const on = i < n;
        if (on !== cardOn[i]) {
          cardOn[i] = on;
          card.style.display = on ? "" : "none";
        }
        if (!on) continue;
        const s = (i - mid) * gap;
        let x = s;
        let y = 0;
        if (p > 1e-4) {
          const rho = (n * gap) / (2 * Math.PI * p);
          const theta = s / rho + angle * p * p;
          x = rho * Math.sin(theta);
          y = rho * Math.cos(theta) - rho + R * p;
        }
        const rf = lerp(1, RADIUS_VAR[i], p);
        x *= rf * stretchX;
        y = y * rf * stretchY + rowShift;

        // Pop in from the middle card outwards.
        const step = Math.floor(Math.abs(i - mid));
        const u = clamp01((t - POP_START - POP_STEP * step) / POP_DUR);
        const pop = easeOutBack(u);

        const w = Math.max(0, lerp(rowSize, ringSize * SIZE_VAR[i], p) * shrink * pop);
        const h = w * 1.1;
        card.style.width = `${w.toFixed(2)}px`;
        card.style.height = `${h.toFixed(2)}px`;
        card.style.transform = `translate3d(${(x - w / 2).toFixed(2)}px, ${(y - h / 2).toFixed(2)}px, 0)`;
        card.style.opacity = (clamp01(u / 0.4) * dim * fade).toFixed(3);

        const show = w >= LABEL_MIN;
        if (show !== labelOn[i]) {
          labelOn[i] = show;
          const label = labels[i];
          if (label) label.style.display = show ? "block" : "none";
        }
      }

      if (!wordsDone) {
        if (t >= WORDS_OUT_END) {
          wordsDone = true;
          above.style.visibility = "hidden";
          byline.style.visibility = "hidden";
        } else {
          // The text block (big lines plus byline) stays centred on the
          // viewport, which is also where the ring ends up. While the row
          // curls, the gap the row left between them closes and the block
          // scales down to fit inside the ring. The byline is counter scaled
          // so it never renders under 10px.
          const inner = R - (ringSize * 1.1) / 2;
          const limit = 2 * inner * 0.9;
          const byFloor = BYLINE_MIN_PX / byFont;
          const ringBlock = (f: number) => {
            const sy = Math.max(f, byFloor);
            return Math.hypot(Math.max(bigW * f, byW * sy), (bigH + BYLINE_GAP) * f + byH * sy);
          };
          let fit = Math.min(1, limit / Math.max(1, Math.hypot(Math.max(bigW, byW), bigH + BYLINE_GAP + byH)));
          // The counter scaled byline takes a little more room: shrink again.
          for (let k = 0; k < 3; k++) {
            const size = ringBlock(fit);
            if (size <= limit) break;
            fit *= limit / size;
          }
          // Phones: the byline has a 10px floor, so keep the big lines at
          // least as wide as it in the ring.
          if (small && bigW > 0) fit = Math.min(1, Math.max(fit, (byW * byFloor) / bigW));
          const scale = lerp(1, fit, p);
          const byScale = Math.max(scale, byFloor);
          const gapPx = lerp(rowGroupGap, BYLINE_GAP * fit, p);
          const blockH = bigH * scale + gapPx + byH * byScale;
          const bigTop = -blockH / 2;
          const byTop = bigTop + bigH * scale + gapPx;
          const out = (1 - clamp01((t - WORDS_OUT_START) / (WORDS_OUT_END - WORDS_OUT_START))).toFixed(3);
          above.style.transform = `translate(-50%, ${bigTop.toFixed(2)}px) scale(${scale.toFixed(4)})`;
          above.style.opacity = out;

          for (let k = 0; k < words.length; k++) {
            const word = words[k];
            if (!word) continue;
            const e = easeOutCubic(clamp01((t - WORD_STAGGER * k) / WORD_IN));
            word.style.opacity = e.toFixed(3);
            word.style.transform = e < 1 ? `translateY(${(22 * (1 - e)).toFixed(2)}px)` : "none";
            word.style.filter = e < 1 ? `blur(${(6 * (1 - e)).toFixed(2)}px)` : "none";
          }

          const lastWord = WORD_STAGGER * Math.max(0, words.length - 1);
          const b = easeOutCubic(clamp01((t - lastWord - BYLINE_AFTER) / WORD_IN));
          const rise = BYLINE_RISE * (1 - b);
          byline.style.transform = `translate(-50%, ${(byTop + rise).toFixed(2)}px) scale(${byScale.toFixed(4)})`;
          byline.style.opacity = (b * Number(out)).toFixed(3);
        }
      }

      if (!bgDone) {
        if (t >= INTRO_END) {
          bgDone = true;
          layer.style.backgroundColor = "";
        } else {
          layer.style.backgroundColor = backgroundAt(t);
        }
      }

      if (!revealed && t >= REVEAL_AT) {
        revealed = true;
        root.classList.add("hero-revealed");
      }
    };

    // Reduced motion: one still frame in the final ellipse, redrawn on resize.
    if (reduced) {
      const still = () => {
        measure();
        draw(REST, 1);
      };
      still();
      window.addEventListener("resize", still);
      return () => {
        active = false;
        mountedRef.current = false;
        window.removeEventListener("resize", still);
      };
    }

    // A fresh clock for this mount: the intro always starts at 0s.
    const start = performance.now();
    let offset = 0; // seconds added by a skip
    let last = start;
    let raf = 0;

    const timeAt = (now: number) => (now - start) / 1000 + offset;

    // Any interaction during the intro jumps to 1.9s: the hero comes in now.
    // (Not the scroll event itself: scroll restoration on reload would fire it.)
    const skipEvents = ["pointerdown", "wheel", "touchmove", "keydown"] as const;
    const skip = () => {
      const t = timeAt(performance.now());
      if (t < SKIP_TO) offset += SKIP_TO - t;
      removeSkip();
    };
    const removeSkip = () => {
      skipEvents.forEach((type) => window.removeEventListener(type, skip));
    };
    skipEvents.forEach((type) =>
      window.addEventListener(type, skip, { passive: true }),
    );

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const t = timeAt(now);
      if (t >= SKIP_TO) removeSkip();
      angle += spinSpeed(t) * dt;
      draw(t, 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("resize", measure);

    return () => {
      active = false;
      mountedRef.current = false;
      cancelAnimationFrame(raf);
      removeSkip();
      window.removeEventListener("resize", measure);
      // Leaving mid intro: make sure the next page is not held hidden. Deferred
      // so React's development remount (which sets mountedRef again) is a no-op.
      if (!revealed) {
        setTimeout(() => {
          if (!mountedRef.current) root.classList.add("hero-revealed");
        }, 0);
      }
    };
  }, []);

  const word = (text: string, k: number) => (
    <span
      key={k}
      className="orbit-word"
      ref={(el) => {
        wordRefs.current[k] = el;
      }}
    >
      {text}
    </span>
  );

  return (
    <div ref={layerRef} className="agent-orbit" aria-hidden="true">
      <div ref={aboveRef} className="orbit-words" style={TEXT_ANCHOR}>
        {orbit.above.map((text, k) => (
          // The space keeps extracted text readable; the flex column drops it.
          <Fragment key={k}>
            {k > 0 && " "}
            {word(text, k)}
          </Fragment>
        ))}
      </div>
      <span ref={bylineRef} className="orbit-byline" style={TEXT_ANCHOR}>
        {orbit.byline}
      </span>
      {CARDS.map((agent, i) => (
        <div
          key={i}
          className="orbit-card"
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
        >
          <Image
            className="orbit-head"
            src={agent.head}
            alt=""
            fill
            unoptimized
            loading="eager"
            draggable={false}
          />
          <span
            className="orbit-role"
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
          >
            {agent.role}
          </span>
        </div>
      ))}
    </div>
  );
}
