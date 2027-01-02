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

  it('follows a refusal in another tab when the browser refuses cookies', async () => {
    mockCookies({ refused: true });
    let stored = 'analytics';
    mockStorage({ getItem: () => stored });
    const { getCookieConsent, setCookieConsent, subscribeToCookieConsent } = await loadModule();
    const listener = vi.fn();
    const unsubscribe = subscribeToCookieConsent(listener);
    setCookieConsent('all');
    listener.mockClear();

    window.dispatchEvent(new StorageEvent('storage', { key: 'colorScheme' }));
    expect(getCookieConsent()).to.equal('all');

    stored = `essential:${Date.now()}`;
    window.dispatchEvent(new StorageEvent('storage', { key: 'docs-cookie-consent' }));
    expect(getCookieConsent()).to.equal('essential');
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it('works when the browser blocks localStorage', async () => {
    mockCookies({ refused: false });
    const block = () => {
      throw new Error('blocked');
    };
    vi.stubGlobal('localStorage', new Proxy({}, { get: block, ownKeys: block }));
    const module = await loadModule();
    const { getCookieConsent, setCookieConsent, subscribeToCookieConsent } = module;
    const listener = vi.fn();
    const unsubscribe = subscribeToCookieConsent(listener);

    setCookieConsent('essential');
    expect(module.deleteTrackingData).not.to.throw();
    listener.mockClear();

    setCookieConsent('all');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(getCookieConsent()).to.equal('all');
    unsubscribe();
  });

  it.each([
    ['restores a refusal from before the shared cookie', 'essential', 'essential', 180],
    ['restores a refusal of 179 days ago', `essential:${Date.now() - 179 * DAY}`, 'essential', 1],
    ['forgets a refusal of 181 days ago', `essential:${Date.now() - 181 * DAY}`, null, undefined],
  ])('%s', async (_, stored, expected, daysLeft) => {
    const written = mockCookies({ refused: false });
    const setItem = vi.fn();
    mockStorage({ getItem: () => stored, setItem });
    const { getCookieConsent, subscribeToCookieConsent } = await loadModule();
    subscribeToCookieConsent(() => {})();

    expect(getCookieConsent()).to.equal(expected);
    const days = written.map((cookie) =>
      Math.round(Number(/max-age=(\d+)/.exec(cookie)![1]) / 86400),
    );
    expect(days).to.deep.equal(daysLeft ? [daysLeft] : []);
    // Only a refusal without a date gets one, or it would never expire.
    const dates = stored === 'essential' ? [expect.stringMatching(/^essential:\d+$/)] : [];
    expect(setItem.mock.calls.map(([, value]) => value)).toEqual(dates);
  });

  it('restores an old refusal when the browser refuses cookies', async () => {
    mockCookies({ refused: true });
    mockStorage({ getItem: () => 'essential' });
    const { getCookieConsent, subscribeToCookieConsent } = await loadModule();
    subscribeToCookieConsent(() => {})();
    expect(getCookieConsent()).to.equal('essential');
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
