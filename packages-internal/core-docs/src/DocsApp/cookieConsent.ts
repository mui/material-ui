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

function saveChoice(consent: CookieConsent) {
  const { hostname, protocol } = window.location;
  const isMuiCom = hostname === 'mui.com' || hostname.endsWith('.mui.com');
  document.cookie = [
    `${COOKIE_NAME}=${consent}`,
    'path=/',
    `max-age=${MAX_AGE_SECONDS}`,
    'samesite=lax',
    ...(isMuiCom ? ['domain=.mui.com'] : []),
    ...(protocol === 'https:' ? ['secure'] : []),
  ].join(';');

  choiceOnThisPage = null;
  if (getCookieConsent() !== consent) {
    choiceOnThisPage = consent;
  }
}

/** The old `analytics` choice does not count: it did not include the ad cookies. */
function hasLegacyRefusal(): boolean {
  try {
    return window.localStorage.getItem(LEGACY_STORAGE_KEY) === 'essential';
  } catch {
    return false;
  }
}

export function setCookieConsent(consent: CookieConsent) {
  saveChoice(consent);
  try {
    window.localStorage.setItem(LEGACY_STORAGE_KEY, consent === 'all' ? 'analytics' : 'essential');
  } catch {
    // The cookie has the choice.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToCookieConsent(listener: () => void) {
  // An old refusal moves to the cookie, so nobody asks again.
  if (getCookieConsent() === null && hasLegacyRefusal()) {
    saveChoice('essential');
  }
  listeners.add(listener);
  // Cookies send no event, so this picks up a choice made in another tab.
  window.addEventListener('focus', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('focus', listener);
  };
}
