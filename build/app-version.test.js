import { appVersion } from './app-version';

describe('appVersion plugin', () => {
  const html = '<html><head><title>x</title></head><body></body></html>';
  it('adds the version meta tag', () => {
    expect(appVersion('abc123').transformIndexHtml(html)).toContain(
      '<meta name="app-version" content="abc123" />',
    );
  });
  it('strips characters that could break the HTML', () => {
    expect(appVersion('a"><script>').transformIndexHtml(html)).toContain('content="ascript"');
  });
  it('defaults to dev', () => {
    delete process.env.APP_VERSION;
    expect(appVersion().transformIndexHtml(html)).toContain('content="dev"');
  });
});
