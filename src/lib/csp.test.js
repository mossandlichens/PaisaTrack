import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

describe('theme boot script and CSP', () => {
  it('nginx.conf allows exactly the inline script in index.html', () => {
    const html = readFileSync('index.html', 'utf8');
    const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    expect(inline).toHaveLength(1);
    const hash = `'sha256-${createHash('sha256').update(inline[0]).digest('base64')}'`;
    const nginx = readFileSync('nginx.conf', 'utf8');
    const policies = nginx.match(/Content-Security-Policy "[^"]+"/g);
    expect(policies.length).toBeGreaterThan(0);
    policies.forEach((p) => expect(p).toContain(`script-src 'self' ${hash}`));
  });
});
