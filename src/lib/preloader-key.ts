// Plain module (no 'use client'): imported by the server layout's inline <head> script as well.
/** sessionStorage key marking that this session has already seen the preloader */
export const SESSION_KEY = 'sp-preloaded';
/** class on <html> while the preloader is showing (set before first paint) */
export const PRELOADING_CLASS = 'sp-preloading';

/**
 * Runs in <head> before first paint. The preloader plays once per session, and only when the
 * session starts on Home (an inner-page landing marks the session as seen).
 * Reduced motion still gets the short fade version, so it is armed for everyone.
 */
export const preloaderHeadScript = `try{var s=sessionStorage;if(location.pathname!=='/'){s.setItem('${SESSION_KEY}','1')}else if(!s.getItem('${SESSION_KEY}')){document.documentElement.classList.add('${PRELOADING_CLASS}')}}catch(e){}`;
