/**
 * Vite plugin: stamps the build's version (the commit SHA in CI) into index.html as
 * <meta name="app-version">, so the deploy job can tell when the new version is live.
 */
export function appVersion(version = process.env.APP_VERSION || 'dev') {
  const safe = String(version).replace(/[^\w.-]/g, '');
  return {
    name: 'paisatrack-app-version',
    transformIndexHtml(html) {
      return html.replace('</head>', `  <meta name="app-version" content="${safe}" />\n  </head>`);
    },
  };
}
