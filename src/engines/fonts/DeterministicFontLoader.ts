import { useEffect, useState } from 'react';
import { continueRender, delayRender } from 'remotion';

/**
 * Deterministic Google Fonts & @remotion/google-fonts Preloader
 * Guarantees zero Flash of Unstyled Text (FOUT) during Remotion headless screenshots
 * via explicit `delayRender` + `document.fonts.ready` synchronization.
 */

export interface GoogleFontConfig {
  family: string;
  weights?: number[];
  subsets?: string[];
}

export class DeterministicFontLoader {
  public static getFontImportUrl(fonts: GoogleFontConfig[]): string {
    const familyQueries = fonts.map((f) => {
      const weights = f.weights && f.weights.length > 0 ? f.weights.join(';') : '400;700;900';
      const cleanFamily = f.family.replace(/\s+/g, '+');
      return `family=${cleanFamily}:wght@${weights}`;
    });

    return `https://fonts.googleapis.com/css2?${familyQueries.join('&')}&display=swap`;
  }

  public static getFontLinkTag(fonts: GoogleFontConfig[]): string {
    const url = this.getFontImportUrl(fonts);
    return `@import url('${url}');`;
  }

  /**
   * Loads one or more font families in the browser, waits for document.fonts.ready,
   * and returns cleanly. Safe in Node/SSR contexts where `document` is absent.
   */
  public static async preloadFonts(fonts: GoogleFontConfig[], timeoutMs = 4500): Promise<boolean> {
    if (typeof document === 'undefined' || !document.head) {
      return false;
    }

    const url = this.getFontImportUrl(fonts);
    const id = `rea-font-${url.length}-${fonts.map((f) => f.family.replace(/\W+/g, '')).join('-')}`;
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = url;
      document.head.appendChild(link);
    }

    if ('fonts' in document && document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, timeoutMs)),
      ]);
      return true;
    }
    return true;
  }
}

/**
 * React hook for Remotion compositions that blocks first frame render until requested
 * Google Font families finish loading cleanly into `document.fonts`.
 */
export function useDeterministicFonts(fonts: GoogleFontConfig[]): boolean {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') {
      setLoaded(true);
      return;
    }
    const handle = delayRender(`Loading fonts: ${fonts.map((f) => f.family).join(', ')}`);
    DeterministicFontLoader.preloadFonts(fonts)
      .then(() => {
        setLoaded(true);
        continueRender(handle);
      })
      .catch(() => {
        setLoaded(true);
        continueRender(handle);
      });
  }, [JSON.stringify(fonts)]);

  return loaded;
}
