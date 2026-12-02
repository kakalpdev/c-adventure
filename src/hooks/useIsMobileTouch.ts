import { useEffect, useState } from 'react';

function detectMobileTouch(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const anyCoarse = window.matchMedia?.('(any-pointer: coarse)').matches ?? false;
  const smallViewport = window.innerWidth < 768;
  return coarse || anyCoarse || smallViewport;
}

function detectLandscape(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth > window.innerHeight;
}

export function useIsMobileTouch(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(detectMobileTouch);

  useEffect(() => {
    const update = () => setIsMobile(detectMobileTouch());

    const mqCoarse = window.matchMedia?.('(pointer: coarse)');
    const mqAnyCoarse = window.matchMedia?.('(any-pointer: coarse)');

    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    mqCoarse?.addEventListener?.('change', update);
    mqAnyCoarse?.addEventListener?.('change', update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      mqCoarse?.removeEventListener?.('change', update);
      mqAnyCoarse?.removeEventListener?.('change', update);
    };
  }, []);

  return isMobile;
}

export function useIsLandscape(): boolean {
  const [isLandscape, setIsLandscape] = useState<boolean>(detectLandscape);

  useEffect(() => {
    const update = () => setIsLandscape(detectLandscape());

    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return isLandscape;
}
