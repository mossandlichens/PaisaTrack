/**
 * The version people see in the app: "v1.0.0 · 425ec32" (release version · short commit).
 * Local builds have no commit, so they read "v1.0.0 · dev".
 */
export function versionLabel(version, commit = 'dev') {
  const short = /^[0-9a-f]{7,40}$/i.test(commit) ? commit.slice(0, 7) : 'dev';
  return `v${version} · ${short}`;
}
