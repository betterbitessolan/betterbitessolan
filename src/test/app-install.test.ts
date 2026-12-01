import { describe, expect, it } from 'vitest';
import { isIOSDevice, shouldShowInstall } from '../lib/app-install';

describe('manifest-only app installation', () => {
  it('hides installation in an installed app on every supported platform', () => {
    expect(shouldShowInstall(true, true, false, false)).toBe(false);
    expect(shouldShowInstall(true, false, true, true)).toBe(false);
  });
  it('supports iPhones and touch-enabled iPads for the Share tip', () => {
    expect(isIOSDevice('Mozilla iPhone Safari', 'iPhone', 5)).toBe(true);
    expect(isIOSDevice('Mozilla Safari', 'MacIntel', 5)).toBe(true);
    expect(isIOSDevice('Mozilla Safari', 'MacIntel', 0)).toBe(false);
  });
  it('offers install on Android and when a native prompt is available', () => {
    expect(shouldShowInstall(false, false, true, false)).toBe(true);
    expect(shouldShowInstall(false, false, false, true)).toBe(true);
    expect(shouldShowInstall(false, false, false, false)).toBe(false);
  });
});