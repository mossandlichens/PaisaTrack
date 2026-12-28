import { versionLabel } from './version-label.js';

describe('versionLabel', () => {
  it('shows the release version and the short commit', () => {
    expect(versionLabel('1.2.0', '425ec32aa9f0c1d2e3f4a5b6c7d8e9f0a1b2c3d4')).toBe(
      'v1.2.0 · 425ec32',
    );
  });

  it('marks local builds as dev', () => {
    expect(versionLabel('1.2.0')).toBe('v1.2.0 · dev');
    expect(versionLabel('1.2.0', 'dev')).toBe('v1.2.0 · dev');
  });
});
