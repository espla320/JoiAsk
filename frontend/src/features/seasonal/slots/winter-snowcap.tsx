"use client";

import {
  WINTER_SNOWCAP_CLASS,
  WINTER_SNOWCAP_ROOT,
  WINTER_SNOWCAP_STAGES,
} from "../themes/winter";
import type { SeasonalSlotRendererProps } from "../types";

export default function WinterSnowcap({ motionLevel }: SeasonalSlotRendererProps) {
  return (
    <span className={WINTER_SNOWCAP_CLASS} data-motion={motionLevel} aria-hidden="true">
      {WINTER_SNOWCAP_STAGES.map((stage) => (
        <picture key={stage} data-snow-stage={stage}>
          <source srcSet={`${WINTER_SNOWCAP_ROOT}-${stage}.webp`} type="image/webp" />
          <img src={`${WINTER_SNOWCAP_ROOT}-${stage}.png`} alt="" draggable={false} />
        </picture>
      ))}
    </span>
  );
}
