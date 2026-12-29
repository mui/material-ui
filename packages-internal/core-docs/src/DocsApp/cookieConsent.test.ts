import { afterEach, describe, expect, it, vi } from 'vitest';
import { isJsdom } from '@mui/internal-test-utils/env';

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

describe('cookieConsent', () => {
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

  it.each([
    ['saves', false],
    ['refuses', true],
  ])('shares the choice between tabs when the browser %s cookies', async (_, refused) => {
    mockCookies({ refused });
    const { getCookieConsent, setCookieConsent, subscribeToCookieConsent } = await loadModule();
    const listener = vi.fn();
    const unsubscribe = subscribeToCookieConsent(listener);
    const otherTab = new BroadcastChannel('mui-cookie-consent');
    const received = vi.fn();
    otherTab.addEventListener('message', (event) => received(event.data));

    setCookieConsent('all');
    await vi.waitFor(() => expect(received).toHaveBeenCalledWith('all'));

    if (!refused) {
      document.cookie = 'mui-cookie-consent=essential';
    }
    listener.mockClear();
    otherTab.postMessage('essential');
    await vi.waitFor(() => expect(listener).toHaveBeenCalled());
    expect(getCookieConsent()).to.equal('essential');

    otherTab.close();
    unsubscribe();
  });

  it('stops listening to the other tabs after it unsubscribes', async () => {
    mockCookies({ refused: false });
    const { subscribeToCookieConsent } = await loadModule();
    const stopped = vi.fn();
    const active = vi.fn();
    subscribeToCookieConsent(stopped)();
    const unsubscribe = subscribeToCookieConsent(active);

    const otherTab = new BroadcastChannel('mui-cookie-consent');
    otherTab.postMessage('essential');
    // The first one would get the message before this one.
    await vi.waitFor(() => expect(active).toHaveBeenCalled());
    expect(stopped).not.toHaveBeenCalled();

    otherTab.close();
    unsubscribe();
  });

  it('ignores an older choice that another tab sends late', async () => {
    mockCookies({ refused: false });
    const { getCookieConsent, setCookieConsent, subscribeToCookieConsent } = await loadModule();
    setCookieConsent('essential');
    const listener = vi.fn();
    const unsubscribe = subscribeToCookieConsent(listener);

    const otherTab = new BroadcastChannel('mui-cookie-consent');
    otherTab.postMessage('all');
    await vi.waitFor(() => expect(listener).toHaveBeenCalled());
    expect(getCookieConsent()).to.equal('essential');

    // The cookie expires.
    document.cookie = '';
    expect(getCookieConsent()).to.equal(null);

    otherTab.close();
    unsubscribe();
  });

  it('follows only a refusal from another tab when the browser refuses cookies', async () => {
    mockCookies({ refused: true });
    const { getCookieConsent, setCookieConsent, subscribeToCookieConsent } = await loadModule();
    setCookieConsent('essential');
    const listener = vi.fn();
    const unsubscribe = subscribeToCookieConsent(listener);

    const otherTab = new BroadcastChannel('mui-cookie-consent');
    otherTab.postMessage('all');
    await vi.waitFor(() => expect(listener).toHaveBeenCalled());
    expect(getCookieConsent()).to.equal('essential');

    otherTab.close();
    unsubscribe();
  });

  it('works when the browser blocks localStorage and BroadcastChannel', async () => {
    mockCookies({ refused: false });
    const block = () => {
      throw new Error('blocked');
    };
    vi.stubGlobal('localStorage', new Proxy({}, { get: block, ownKeys: block }));
    vi.stubGlobal('BroadcastChannel', block);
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
