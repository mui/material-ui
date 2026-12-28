import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isJsdom } from '@mui/internal-test-utils/env';

const DAY = 24 * 60 * 60 * 1000;

// The choice also lives in memory, so each test gets a fresh copy in jsdom. Real browsers reuse it.
async function loadModule() {
  vi.resetModules();
  return import('./cookieConsent');
}

function mockCookies({ refused }: { refused: boolean }) {
  let saved = '';
  const written: string[] = [];
  Object.defineProperty(document, 'cookie', {
    configurable: true,
    get: () => saved,
    set: (value: string) => {
      written.push(value);
      saved = refused ? '' : value.split(';')[0];
    },
  });
  return written;
}

function mockStorage(storage: Partial<Storage>) {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, ...storage });
}

describe('cookieConsent', () => {
  beforeEach(() => {
    mockStorage({});
  });

  afterEach(() => {
    Reflect.deleteProperty(document, 'cookie');
    vi.unstubAllGlobals();
  });

  it('keeps the choice on the page when the browser refuses cookies', async () => {
    mockCookies({ refused: true });
    const { getCookieConsent, setCookieConsent, subscribeToCookieConsent } = await loadModule();
    const listener = vi.fn();
    const unsubscribe = subscribeToCookieConsent(listener);
    expect(getCookieConsent()).to.equal(null);

    setCookieConsent('essential');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(getCookieConsent()).to.equal('essential');

    setCookieConsent('all');
    expect(getCookieConsent()).to.equal('all');
    unsubscribe();
  });

  it('works when the browser blocks localStorage', async () => {
    mockCookies({ refused: false });
    const block = () => {
      throw new Error('blocked');
    };
    mockStorage({ getItem: block, setItem: block });
    const { getCookieConsent, setCookieConsent, subscribeToCookieConsent } = await loadModule();
    const listener = vi.fn();
    const unsubscribe = subscribeToCookieConsent(listener);

    setCookieConsent('all');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(getCookieConsent()).to.equal('all');
    unsubscribe();
  });

  it.each([
    ['restores a refusal from before the shared cookie', 'essential', 'essential'],
    ['restores a refusal of 179 days ago', `essential:${Date.now() - 179 * DAY}`, 'essential'],
    ['forgets a refusal of 181 days ago', `essential:${Date.now() - 181 * DAY}`, null],
  ])('%s', async (_, stored, expected) => {
    mockCookies({ refused: false });
    const setItem = vi.fn();
    mockStorage({ getItem: () => stored, setItem });
    const { getCookieConsent, subscribeToCookieConsent } = await loadModule();
    subscribeToCookieConsent(() => {})();

    expect(getCookieConsent()).to.equal(expected);
    // Only a refusal without a date gets one, or it would never expire.
    expect(setItem).toHaveBeenCalledTimes(stored === 'essential' ? 1 : 0);
  });

  // A real browser does not let a test replace the location.
  it.skipIf(!isJsdom())('shares the cookie with the subdomains of mui.com only', async () => {
    const written = mockCookies({ refused: false });
    const { setCookieConsent } = await loadModule();
    const choices = [
      ['mui.com', 'https:', ';domain=.mui.com;secure'],
      ['next.mui.com', 'https:', ';domain=.mui.com;secure'],
      ['notmui.com', 'https:', ';secure'],
      ['localhost', 'http:', ''],
    ];

    choices.forEach(([hostname, protocol, attributes]) => {
      vi.stubGlobal('location', { hostname, protocol });
      setCookieConsent('all');
      expect(written.at(-1)).to.equal(
        `mui-cookie-consent=all;path=/;max-age=15552000;samesite=lax${attributes}`,
      );
    });
  });
});
