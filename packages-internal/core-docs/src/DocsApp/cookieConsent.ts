import { getCookie } from '../helpers/helpers';

/** `all` allows the analytics and ad cookies. `essential` allows neither. */
export type CookieConsent = 'all' | 'essential';

// All the subdomains share it, so visitors choose once.
const COOKIE_NAME = 'mui-cookie-consent';
const MAX_AGE_SECONDS = 180 * 24 * 60 * 60;

// Where the choice was before. Docs with an older version of this package still read it.
const LEGACY_STORAGE_KEY = 'docs-cookie-consent';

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

function saveInCookie(consent: CookieConsent, maxAgeSeconds = MAX_AGE_SECONDS) {
  writeCookie(COOKIE_NAME, consent, maxAgeSeconds);
  choiceOnThisPage = getCookie(COOKIE_NAME) === consent ? null : consent;
}

function saveInStorage(consent: CookieConsent) {
  try {
    // The date ends a refusal at the same time as the cookie. localStorage has no expiry.
    const value = consent === 'all' ? 'analytics' : `essential:${Date.now()}`;
    window.localStorage.setItem(LEGACY_STORAGE_KEY, value);
  } catch {
    // The cookie has the choice.
  }
}

/**
 * Keeps a refusal in the cookie and in localStorage, so nobody asks again and the old docs follow
 * it. The old `analytics` choice does not count: it did not include the ad cookies.
 */
function syncRefusal() {
  try {
    const cookie = getCookie(COOKIE_NAME);
    const stored = window.localStorage.getItem(LEGACY_STORAGE_KEY) ?? '';
    const [choice, date] = stored.split(':');
    if (stored === 'essential') {
      // Only the old docs save it without a date. It wins over the cookie, and its time starts now.
      saveInCookie('essential');
      saveInStorage('essential');
    } else if (cookie === 'essential' && choice === 'analytics') {
      // For the old docs only. The cookie has the real date, so this copy never restores it.
      window.localStorage.setItem(LEGACY_STORAGE_KEY, 'essential:0');
    } else if (cookie === undefined && choice === 'essential') {
      // Only for the time that was left, so the banner still asks again after 180 days.
      const secondsLeft = MAX_AGE_SECONDS - Math.round((Date.now() - Number(date)) / 1000);
      if (secondsLeft > 0) {
        saveInCookie('essential', secondsLeft);
      }
    }
  } catch {
    // Without localStorage, there is nothing to sync.
  }
}

export function setCookieConsent(consent: CookieConsent) {
  saveInCookie(consent);
  saveInStorage(consent);
  listeners.forEach((listener) => listener());
}

export function subscribeToCookieConsent(listener: () => void) {
  const handleChange = () => {
    syncRefusal();
    listener();
  };
  syncRefusal();
  listeners.add(listener);
  // Cookies send no event. The copy in localStorage tells the other tabs of this site at once,
  // and the others pick up a choice made on another subdomain (`pageshow`: the Back button).
  window.addEventListener('storage', handleChange);
  window.addEventListener('focus', handleChange);
  window.addEventListener('pageshow', handleChange);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleChange);
    window.removeEventListener('focus', handleChange);
    window.removeEventListener('pageshow', handleChange);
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
