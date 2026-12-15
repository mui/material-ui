import { describe, it, expect } from 'vitest';
import formatMuiErrorMessage from './formatMuiErrorMessage';

describe('formatMuiErrorMessage', () => {
  it('fills the message template with the runtime values in development', () => {
    expect(formatMuiErrorMessage(3, 'red', 'blue', 'Unsupported %s color, use %s.')).toBe(
      'Unsupported red color, use blue.',
    );
  });

  it('returns a message without runtime values unchanged in development', () => {
    expect(formatMuiErrorMessage(1, 'Expected valid input target.')).toBe(
      'Expected valid input target.',
    );
  });
});
