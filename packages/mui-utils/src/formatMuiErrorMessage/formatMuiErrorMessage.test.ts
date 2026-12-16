import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { isJsdom } from '@mui/internal-test-utils/env';
import formatMuiErrorMessage from './formatMuiErrorMessage';

describe('formatMuiErrorMessage', () => {
  describe('in development', () => {
    it('fills the message template with the runtime values', () => {
      expect(formatMuiErrorMessage(3, 'red', 'blue', 'Unsupported %s color, use %s.')).toBe(
        'MUI error #3: Unsupported red color, use blue.',
      );
    });

    it('returns a message without runtime values unchanged', () => {
      expect(formatMuiErrorMessage(1, 'Expected valid input target.')).toBe(
        'MUI error #1: Expected valid input target.',
      );
    });
  });

  // The browser build replaces `process.env.NODE_ENV` at build time, so only jsdom can stub it.
  describe.skipIf(!isJsdom())('in production', () => {
    beforeEach(() => {
      vi.stubEnv('NODE_ENV', 'production');
    });

    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it('links to the full message', () => {
      expect(formatMuiErrorMessage(3, 'red', 'blue')).toBe(
        'Minified MUI error #3; visit https://mui.com/production-error/?code=3&args%5B%5D=red&args%5B%5D=blue for the full message.',
      );
    });
  });
});
