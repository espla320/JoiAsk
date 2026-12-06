"use client";

import { useEffect, useRef } from "react";
import {
  WINTER_SNOWCAP_CLASS,
  WINTER_SNOWFLAKES,
  WINTER_WORDMARK,
} from "../themes/winter";
import type { SeasonalEffectProps } from "./effect-types";

const THIN_SNOW = 2;
const MEDIUM_SNOW = 8;
const THICK_SNOW = 18;
const MAX_FLAKE_SIZE = 24;

interface Snowflake {
  sprite: HTMLImageElement;
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
}

interface SnowTarget {
  element: HTMLSpanElement;
  bounds: DOMRect;
}

function loadSprite(src: string): HTMLImageElement {
  const image = new Image();
  image.onerror = () => {
    image.onerror = null;
    image.src = `${src}.png`;
  };
  image.src = `${src}.webp`;
  return image;
}

export default function WinterSnow({ motion, tokens }: SeasonalEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snowDepth = useRef(new WeakMap<HTMLSpanElement, number>());

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const depths = snowDepth.current;
    const sprites = WINTER_SNOWFLAKES.map(loadSprite);
    let width = 0;
    let height = 0;
    let flakes: Snowflake[] = [];
    let targets: SnowTarget[] = [];
    let snowfallTop = 0;
    let nextMeasurement = 0;
    let lastFrame = 0;
    let frameId = 0;

    function makeFlake(y: number): Snowflake {
      const spriteIndex = Math.random() < 0.55 ? 0 : 1 + Math.floor(Math.random() * 2);
      return {
        sprite: sprites[spriteIndex],
        x: Math.random() * width,
        y,
        size: spriteIndex === 0 ? 4 + Math.random() * 6 : 8 + Math.random() * 16,
        speed: 40 + Math.random() * 60,
        phase: Math.random() * Math.PI * 2,
      };
    }

    function invalidateMeasurements() {
      nextMeasurement = 0;
    }

    function resize() {
      if (!canvas || !context) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.min(140, Math.round((width * height) / 13000));
      flakes = Array.from({ length: count }, () => makeFlake(Math.random() * height));
      invalidateMeasurements();
    }

    function measureTargets() {
      snowfallTop = Math.max(0, document.querySelector(".navbar")?.getBoundingClientRect().bottom ?? 0);
      targets = [];
      for (const element of document.querySelectorAll<HTMLSpanElement>(`.${WINTER_SNOWCAP_CLASS}`)) {
        const bounds = element.getBoundingClientRect();
        if (bounds.top >= snowfallTop && bounds.top < height && bounds.width > 0) {
          targets.push({ element, bounds });
        }
      }
    }

    function addSnow(element: HTMLSpanElement) {
      const depth = depths.get(element) ?? 0;
      if (depth >= THICK_SNOW) return;
      depths.set(element, depth + 1);
      switch (depth + 1) {
        case THIN_SNOW:
          element.dataset.snowLevel = "thin";
          break;
        case MEDIUM_SNOW:
          element.dataset.snowLevel = "medium";
          break;
        case THICK_SNOW:
          element.dataset.snowLevel = "thick";
          break;
      }
    }

    function draw(now: number) {
      if (!context) return;
      // Remeasure after scrolling and pick up async card and form changes.
      if (now >= nextMeasurement) {
        measureTargets();
        nextMeasurement = now + 200;
      }
      const elapsed = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
      lastFrame = now;
      context.clearRect(0, 0, width, height);

      for (const [index, flake] of flakes.entries()) {
        const halfSize = flake.size / 2;
        const previousEdge = flake.y + halfSize;
        flake.y += flake.speed * elapsed;
        flake.x += Math.sin(now / 750 + flake.phase) * 16 * elapsed;
        const target = targets.find(({ bounds }) =>
          previousEdge < bounds.top && flake.y + halfSize >= bounds.top &&
          flake.x >= bounds.left && flake.x <= bounds.right
        );

        if (target || flake.y - halfSize > height) {
          if (target) addSnow(target.element);
          flakes[index] = makeFlake(-MAX_FLAKE_SIZE - Math.random() * 30);
        } else if (flake.y - halfSize >= snowfallTop && flake.sprite.complete && flake.sprite.naturalWidth) {
          context.drawImage(flake.sprite, flake.x - halfSize, flake.y - halfSize, flake.size, flake.size);
        }
      }
      frameId = window.requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", invalidateMeasurements, { passive: true });
    frameId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", invalidateMeasurements);
    };
  }, [motion]);

  return (
    <div className="seasonal-effect seasonal-effect--winter">
      {motion === "full" && (
        <canvas
          ref={canvasRef}
          className="seasonal-winter-canvas"
          style={{ opacity: tokens.opacity }}
        />
      )}
      <picture className="seasonal-winter-wordmark">
        <source srcSet={`${WINTER_WORDMARK}.webp`} type="image/webp" />
        <img src={`${WINTER_WORDMARK}.png`} alt="" draggable={false} loading="lazy" />
      </picture>
    </div>
  );
}
