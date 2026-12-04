'use client';

import {
  PLATE_PRESETS,
  useThemeBackground,
  type PlatePage,
} from '@/hooks/useThemeBackground';
import { AnimatedContourBackground, BACKDROP_HEIGHT } from '@/components/ui/AnimatedContourBackground';

/** How much of the page colour lies over the plate: quiet for the Stan Scribe pages, watermark for the card. */
export const VEIL = { quiet: 0.6, watermark: 0.75 } as const;

interface ContourBackdropProps {
  /** Which page's landscape plate to render. */
  page: PlatePage;
  /**
   * Lay a page-colored veil over the plate so the contours sit well back from long reading (the
   * Stan Scribe pages). A fixed sibling at the same -z-10, later in the DOM, so it paints on top.
   */
  quiet?: boolean;
  /**
   * The plate drawn three times larger under a 75% veil, so its contours read as a watermark (the card page,
   * owner 2026-12-03). The zoom thickens the lines threefold too, which is why the veil is heavier than quiet's.
   */
  watermark?: boolean;
}

/**
 * Single client-side entry point for the per-page fixed contour plate, so the
 * pages themselves stay server components. Resolves the theme-specific plate
 * and hands it to the fixed inlining layer.
 */
export function ContourBackdrop({ page, quiet = false, watermark = false }: ContourBackdropProps) {
  const { lightPlate, darkPlate, lightPlateMobile, darkPlateMobile, glowSrc, mounted, isMobile, isDark } =
    useThemeBackground(PLATE_PRESETS[page]);
  return (
    <>
      <AnimatedContourBackground
        lightPlate={lightPlate}
        darkPlate={darkPlate}
        lightPlateMobile={lightPlateMobile}
        darkPlateMobile={darkPlateMobile}
        glowSrc={glowSrc}
        mounted={mounted}
        isMobile={isMobile}
        isDark={isDark}
        zoom={watermark ? 3 : 1}
      />
      {(quiet || watermark) && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 right-0 top-0 -z-10 bg-background print:hidden"
          style={{ height: BACKDROP_HEIGHT, opacity: watermark ? VEIL.watermark : VEIL.quiet }}
        />
      )}
    </>
  );
}
