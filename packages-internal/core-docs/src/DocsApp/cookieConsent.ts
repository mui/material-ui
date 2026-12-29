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

function saveInCookie(consent: CookieConsent) {
  writeCookie(COOKIE_NAME, consent, MAX_AGE_SECONDS);
  choiceOnThisPage = null;
  if (getCookieConsent() !== consent) {
    choiceOnThisPage = consent;
  }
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
 * Moves an old refusal to the cookie, so nobody asks again. The old `analytics` choice does not
 * count: it did not include the ad cookies.
 */
function restoreOldRefusal() {
  if (getCookieConsent() !== null) {
    return;
  }
  try {
    const [choice, date] = (window.localStorage.getItem(LEGACY_STORAGE_KEY) ?? '').split(':');
    const isRecent = !date || Date.now() - Number(date) < MAX_AGE_SECONDS * 1000;
    if (choice !== 'essential' || !isRecent) {
      return;
    }
    if (!date) {
      // From before the shared cookie: its time starts now.
      saveInStorage('essential');
    }
    saveInCookie('essential');
  } catch {
    // Without localStorage, there is no old choice.
  }
}

export function setCookieConsent(consent: CookieConsent) {
  saveInCookie(consent);
  saveInStorage(consent);
  listeners.forEach((listener) => listener());
}

/** Without the cookie, a refusal in another tab has to replace the choice of this page. */
function followRefusalInOtherTab({ key, newValue }: StorageEvent) {
  const isRefusal = key === LEGACY_STORAGE_KEY && newValue?.startsWith('essential');
  if (isRefusal && choiceOnThisPage !== null) {
    choiceOnThisPage = 'essential';
  }
}

export function subscribeToCookieConsent(listener: () => void) {
  restoreOldRefusal();
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    followRefusalInOtherTab(event);
    listener();
  };
  // Cookies send no event. The copy in localStorage tells the other tabs of this site at once,
  // and the focus picks up a choice made on another subdomain.
  window.addEventListener('storage', handleStorage);
  window.addEventListener('focus', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('focus', listener);
  };
}

/** Docs with an older version of this package do not read the cookie, so they need the refusal too. */
export function shareRefusalWithOldDocs() {
  // With Do Not Track or after the cookie expired, there is no refusal to share.
  if (getCookieConsent() !== 'essential') {
    return;
  }
  try {
    if (window.localStorage.getItem(LEGACY_STORAGE_KEY) === 'analytics') {
      saveInStorage('essential');
    }
  } catch {
    // Without localStorage, the old docs have no choice saved.
  }
}

// Google, and LiveIntent, which Apollo loads.
const TRACKING_COOKIES = ['_ga', '_gcl', '_li_', '_lc2_'];
const TRACKING_STORAGE = /^(apolloAnonId|liveIntentData|_li_duid)$|_(eventQueue|canTrack)$/;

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
