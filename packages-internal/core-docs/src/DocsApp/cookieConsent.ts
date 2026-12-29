import { getCookie } from '../helpers/helpers';

/** `all` allows the analytics and ad cookies. `essential` allows neither. */
export type CookieConsent = 'all' | 'essential';

// All the subdomains share it, so visitors choose once.
const COOKIE_NAME = 'mui-cookie-consent';
const MAX_AGE_SECONDS = 180 * 24 * 60 * 60;

const listeners = new Set<() => void>();
// Only for a browser that refuses the cookie: the choice lives here until the next page load.
let choiceOnThisPage: CookieConsent | null = null;

/** The saved choice, or null when the visitor has not chosen yet. */
export function getCookieConsent(): CookieConsent | null {
  const saved = getCookie(COOKIE_NAME);
  return saved === 'all' || saved === 'essential' ? saved : choiceOnThisPage;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number) {
  const { hostname, protocol } = window.location;
  const isMuiCom = hostname === 'mui.com' || hostname.endsWith('.mui.com');
  document.cookie = [
    `${name}=${value}`,
    'path=/',
    `max-age=${maxAgeSeconds}`,
    'samesite=lax',
    ...(isMuiCom ? ['domain=.mui.com'] : []),
    ...(protocol === 'https:' ? ['secure'] : []),
  ].join(';');
}

function keepOnThisPage(consent: CookieConsent) {
  // A saved cookie is never older than a message from another tab, so it wins.
  choiceOnThisPage = getCookie(COOKIE_NAME) === undefined ? consent : null;
}

/** Cookies send no event, so this tells the other tabs of this site about a choice. */
function openChannel() {
  try {
    return new BroadcastChannel(COOKIE_NAME);
  } catch {
    // Some browsers block it together with the cookies.
    return null;
  }
}

export function setCookieConsent(consent: CookieConsent) {
  writeCookie(COOKIE_NAME, consent, MAX_AGE_SECONDS);
  keepOnThisPage(consent);
  listeners.forEach((listener) => listener());

  const channel = openChannel();
  channel?.postMessage(consent);
  channel?.close();
}

/** The choice was in localStorage before the shared cookie. */
function deleteOldChoice() {
  try {
    window.localStorage.removeItem('docs-cookie-consent');
  } catch {
    // Without localStorage, there is nothing to delete.
  }
}

export function subscribeToCookieConsent(listener: () => void) {
  deleteOldChoice();
  listeners.add(listener);
  const channel = openChannel();
  channel?.addEventListener('message', (event: MessageEvent<CookieConsent>) => {
    // Without a cookie, a late "all" could replace a newer refusal, so only a refusal counts.
    if (event.data === 'essential') {
      keepOnThisPage('essential');
    }
    listener();
  });
  // These pick up a choice made on another subdomain (`pageshow`: the Back button).
  window.addEventListener('focus', listener);
  window.addEventListener('pageshow', listener);
  return () => {
    listeners.delete(listener);
    channel?.close();
    window.removeEventListener('focus', listener);
    window.removeEventListener('pageshow', listener);
  };
}

// Google, LiveIntent (Apollo loads it), and PostHog (the legal pages use it).
const TRACKING_COOKIES = ['_ga', '_gcl', '_li_', '_lc2_', 'lidids.', 'ph_'];
const TRACKING_STORAGE =
  /^(apolloAnonId|liveIntentData|_li_duid|_li_ss)$|_(eventQueue|canTrack)$|^ph_/;

/** The tracking stops without consent, but what it saved stays. */
export function deleteTrackingData() {
  document.cookie
    .split('; ')
    .map((cookie) => cookie.split('=')[0])
    .filter((name) => TRACKING_COOKIES.some((prefix) => name.startsWith(prefix)))
    .forEach((name) => writeCookie(name, '', 0));
  try {
    Object.keys(window.localStorage)
      .filter((name) => TRACKING_STORAGE.test(name))
      .forEach((name) => window.localStorage.removeItem(name));
  } catch {
    // Without localStorage, there is nothing to delete.
  }
}
