import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createRenderer, screen } from '@mui/internal-test-utils';
import { isJsdom } from '@mui/internal-test-utils/env';
import Router from 'next/router';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { AnalyticsProvider, useAnalyticsConsent } from './AnalyticsProvider';
import { getCookie } from '../helpers/helpers';
import type * as BrandingCssVarsProviderModule from '../branding/BrandingCssVarsProvider';

const theme = createTheme();

vi.mock('../branding/BrandingCssVarsProvider', async (importOriginal) => ({
  ...(await importOriginal<typeof BrandingCssVarsProviderModule>()),
  BrandingCssThemeProvider: ({ children }: { children: React.ReactNode }) => children,
}));

describe('AnalyticsProvider', () => {
  const { render, renderToString } = createRenderer();
  const doNotTrackDescriptor = Object.getOwnPropertyDescriptor(navigator, 'doNotTrack');

  // WebKit rejects more than 100 history writes per 10 seconds, so write only on a change.
  function resetUrl() {
    if (window.location.pathname !== '/' || window.location.search || window.location.hash) {
      window.history.replaceState(null, '', '/');
    }
  }

  function renderProvider(children: React.ReactNode = null) {
    const view = render(
      <ThemeProvider theme={theme}>
        <AnalyticsProvider>{children}</AnalyticsProvider>
      </ThemeProvider>,
    );
    return {
      ...view,
      user: view.user.setup({ advanceTimers: vi.advanceTimersByTimeAsync }),
    };
  }

  async function advanceTimers(milliseconds: number) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(milliseconds);
    });
  }

  function saveCookie(value: string, maxAge = 60) {
    document.cookie = `mui-cookie-consent=${value};path=/;max-age=${maxAge}`;
  }

  async function findDialog() {
    await advanceTimers(32);
    return screen.getByRole('dialog');
  }

  beforeEach(() => {
    // Control both the opening frames and transition completion, including in background tabs.
    vi.useFakeTimers({
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout'],
    });
    // Testing Library uses this bridge to drain its async wrapper with fake timers.
    vi.stubGlobal('jest', { advanceTimersByTime: vi.advanceTimersByTime });
    const storage = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    });
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: '0' });
    resetUrl();
    vi.stubGlobal('gtag', vi.fn());
  });

  afterEach(() => {
    saveCookie('', 0);
    resetUrl();
    if (doNotTrackDescriptor) {
      Object.defineProperty(navigator, 'doNotTrack', doNotTrackDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'doNotTrack');
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('reopens saved consent on page load and clears the hash after a choice', async () => {
    saveCookie('all');
    window.history.replaceState({ existing: true }, '', '/material-ui/?test=1#cookie-preferences');
    const { user } = renderProvider();

    await findDialog();
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
      'We use cookies to understand site usage and improve our content. This includes third-party analytics and marketing. Cookie policy. Current preference: All accepted',
    );
    expect(getCookie('mui-cookie-consent')).to.equal('all');
    await user.click(screen.getByRole('button', { name: 'Essential only' }));

    await advanceTimers(theme.transitions.duration.leavingScreen);
    expect(screen.queryByRole('dialog')).to.equal(null);
    expect(getCookie('mui-cookie-consent')).to.equal('essential');
    expect(window.location.pathname + window.location.search).to.equal('/material-ui/?test=1');
    expect(window.location.hash).to.equal('');
    expect(window.history.state).to.deep.equal({ existing: true });
  });

  it.each([
    ['Accept all', 'granted'],
    ['Essential only', 'denied'],
  ])('"%s" sets analytics and ads to %s', async (button, status) => {
    const { user } = renderProvider();
    await findDialog();
    expect(window.gtag).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: button }));
    expect(window.gtag).toHaveBeenLastCalledWith('consent', 'update', {
      ad_storage: status,
      ad_user_data: status,
      ad_personalization: status,
      analytics_storage: status,
    });
  });

  it.each([
    ['starts', 'all', '0', true],
    ['does not start', 'essential', '0', false],
    ['does not start', 'all', '1', false],
  ])('%s Apollo on page load with "%s" and Do Not Track %s', (_, choice, doNotTrack, started) => {
    const initApollo = vi.fn();
    vi.stubGlobal('initApollo', initApollo);
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: doNotTrack });
    saveCookie(choice);
    renderProvider();
    // Strict Mode calls it twice. The script itself starts once.
    expect(initApollo.mock.calls.length > 0).to.equal(started);
  });

  // A real browser does not let a test replace the location.
  it.skipIf(!isJsdom()).each([
    ['reloads the page after a refusal', 'essential', true, 1],
    ['reloads the page after the cookie expires', '', true, 1],
    ['does not reload the page after a refusal', 'essential', false, 0],
  ])('%s with "%s" and Apollo started: %s', (_, choice, apolloInitialized, reloads) => {
    const reload = vi.fn();
    const { hostname, protocol, href } = window.location;
    const url = { hostname, protocol, href, pathname: '/', search: '', hash: '' };
    vi.stubGlobal('location', { ...url, reload });
    vi.stubGlobal('apolloInitialized', apolloInitialized);
    saveCookie('all');
    renderProvider();
    expect(reload).toHaveBeenCalledTimes(0);

    saveCookie(choice, choice ? 60 : 0);
    act(() => {
      window.dispatchEvent(new Event('focus'));
    });
    expect(reload).toHaveBeenCalledTimes(reloads);
  });

  const googleCookies = ['_ga', '_ga_TEST', '_gcl_au'];
  function saveTrackingData() {
    googleCookies.forEach((name) => {
      document.cookie = `${name}=1;path=/;max-age=60`;
    });
    window.localStorage.setItem('apolloAnonId', '1');
  }

  it('deletes what Google and Apollo saved after "Essential only"', async () => {
    saveTrackingData();
    saveCookie('all');
    const { user } = renderProvider(<a href="#cookie-preferences">Cookie settings</a>);
    expect(googleCookies.map(getCookie)).to.deep.equal(['1', '1', '1']);
    expect(window.localStorage.getItem('apolloAnonId')).to.equal('1');

    act(() => {
      window.history.replaceState(null, '', '/#cookie-preferences');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    await findDialog();
    await user.click(screen.getByRole('button', { name: 'Essential only' }));
    expect(googleCookies.map(getCookie)).to.deep.equal([undefined, undefined, undefined]);
    expect(window.localStorage.getItem('apolloAnonId')).to.equal(null);
    expect(getCookie('mui-cookie-consent')).to.equal('essential');
  });

  it('deletes what Google and Apollo saved with Do Not Track', () => {
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: '1' });
    saveTrackingData();
    saveCookie('all');
    renderProvider();
    expect(googleCookies.map(getCookie)).to.deep.equal([undefined, undefined, undefined]);
    expect(window.localStorage.getItem('apolloAnonId')).to.equal(null);
    // The setting of the browser can change, so the choice stays.
    expect(getCookie('mui-cookie-consent')).to.equal('all');
  });

  // The server does not know the setting, so the page assumes Do Not Track until it hydrates.
  it.each([
    ['keeps', '0', '1'],
    ['deletes', '1', undefined],
  ])('%s what Google saved when the page hydrates with Do Not Track %s', (_, setting, saved) => {
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: setting });
    saveTrackingData();
    saveCookie('all');
    const { hydrate } = renderToString(
      <ThemeProvider theme={theme}>
        <AnalyticsProvider>Page</AnalyticsProvider>
      </ThemeProvider>,
    );
    hydrate();
    expect(googleCookies.map(getCookie)).to.deep.equal([saved, saved, saved]);
  });

  it('denies everything and does not ask with Do Not Track', async () => {
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: '1' });
    saveCookie('all');
    renderProvider();
    await advanceTimers(32);
    expect(screen.queryByRole('dialog')).to.equal(null);
    expect(window.gtag).toHaveBeenLastCalledWith('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
  });

  it('does not show a current preference before the first choice', async () => {
    renderProvider();
    await findDialog();
    expect(screen.queryByText(/Current preference:/)).to.equal(null);
  });

  it('cancels the pending opening frame when consent is given between frames', async () => {
    function ConsentButton() {
      const { setEssentialOnly } = useAnalyticsConsent();
      return <button onClick={setEssentialOnly}>Choose essential cookies</button>;
    }

    const { user } = renderProvider(<ConsentButton />);
    await advanceTimers(16);
    await user.click(screen.getByRole('button', { name: 'Choose essential cookies' }));
    expect(getCookie('mui-cookie-consent')).to.equal('essential');

    await advanceTimers(16);
    expect(screen.queryByRole('dialog')).to.equal(null);
  });

  it('allows reopening repeatedly through a hash link', async () => {
    saveCookie('essential');
    const { user } = renderProvider(<a href="#cookie-preferences">Cookie settings</a>);
    expect(screen.queryByRole('dialog')).to.equal(null);

    const reopenAndAccept = async (currentPreference: string) => {
      const hashChanged = new Promise<void>((resolve) => {
        window.addEventListener('hashchange', () => resolve(), { once: true });
      });
      await user.click(screen.getByRole('link', { name: 'Cookie settings' }));
      await act(async () => {
        // jsdom dispatches hashchange through a nested timeout.
        await vi.advanceTimersByTimeAsync(1);
        await hashChanged;
      });
      await findDialog();
      expect(screen.getByText(`Current preference: ${currentPreference}`)).not.to.equal(null);
      await user.click(screen.getByRole('button', { name: 'Accept all' }));
      await advanceTimers(theme.transitions.duration.leavingScreen);
      expect(screen.queryByRole('dialog')).to.equal(null);
      expect(getCookie('mui-cookie-consent')).to.equal('all');
    };
    await reopenAndAccept('Essential only');
    await reopenAndAccept('All accepted');
  });

  it.each(['hashChangeComplete', 'routeChangeComplete'] as const)(
    'opens after Next.js %s navigation',
    async (event) => {
      saveCookie('essential');
      renderProvider();
      act(() => {
        window.history.pushState(null, '', '/#cookie-preferences');
        Router.events.emit(event, '/#cookie-preferences', { shallow: false });
      });
      await findDialog();
    },
  );

  describe('the choice from before the shared cookie', () => {
    it('keeps a refusal, and shares it', async () => {
      window.localStorage.setItem('docs-cookie-consent', 'essential');
      renderProvider();
      await advanceTimers(32);
      expect(screen.queryByRole('dialog')).to.equal(null);
      expect(getCookie('mui-cookie-consent')).to.equal('essential');
    });

    it('asks again after "Allow analytics", because it did not include ads', async () => {
      window.localStorage.setItem('docs-cookie-consent', 'analytics');
      renderProvider();
      await findDialog();
      expect(getCookie('mui-cookie-consent')).to.equal(undefined);
    });

    it('does not win over the cookie', async () => {
      window.localStorage.setItem('docs-cookie-consent', 'essential');
      saveCookie('all');
      renderProvider();
      expect(getCookie('mui-cookie-consent')).to.equal('all');
      expect(window.gtag).toHaveBeenLastCalledWith(
        'consent',
        'update',
        expect.objectContaining({ analytics_storage: 'granted' }),
      );
    });

    it.each([
      ['Accept all', /^analytics$/],
      ['Essential only', /^essential:\d+$/],
    ])('also saves "%s" in the old place', async (button, saved) => {
      const { user } = renderProvider();
      await findDialog();
      await user.click(screen.getByRole('button', { name: button }));
      expect(window.localStorage.getItem('docs-cookie-consent')).to.match(saved);
    });
  });

  it('stops the tracking and asks again when the cookie expires', async () => {
    saveTrackingData();
    saveCookie('all');
    renderProvider();
    await advanceTimers(32);
    expect(screen.queryByRole('dialog')).to.equal(null);

    saveCookie('', 0);
    act(() => {
      window.dispatchEvent(new Event('focus'));
    });
    await findDialog();
    expect(window.gtag).toHaveBeenLastCalledWith(
      'consent',
      'update',
      expect.objectContaining({ ad_storage: 'denied', analytics_storage: 'denied' }),
    );
    expect(googleCookies.map(getCookie)).to.deep.equal([undefined, undefined, undefined]);
  });

  it.each(['focus', 'storage'])(
    'closes when the visitor chose in another tab: %s',
    async (event) => {
      renderProvider();
      await findDialog();
      saveCookie('essential');
      act(() => {
        window.dispatchEvent(new Event(event));
      });
      await advanceTimers(theme.transitions.duration.leavingScreen);
      expect(screen.queryByRole('dialog')).to.equal(null);
    },
  );
});
