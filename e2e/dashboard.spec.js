import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Builds the E2E Dashboard from a small report and checks the page in the browser.
const report = {
  stats: { duration: 4200 },
  errors: [],
  suites: [
    {
      file: 'expenses.spec.js',
      specs: [
        {
          title: 'adds an expense',
          tests: [
            {
              projectName: 'chromium',
              status: 'expected',
              results: [{ status: 'passed', duration: 900 }],
            },
          ],
        },
        {
          title: 'filters by category',
          tests: [
            {
              projectName: 'webkit',
              status: 'flaky',
              results: [
                { status: 'failed', duration: 300 },
                { status: 'passed', duration: 400 },
              ],
            },
          ],
        },
        {
          title: 'exports a CSV',
          tests: [
            {
              projectName: 'chromium',
              status: 'unexpected',
              results: [{ status: 'failed', duration: 120 }],
            },
          ],
        },
        {
          title: 'mobile only',
          tests: [
            {
              projectName: 'chromium',
              status: 'skipped',
              results: [{ status: 'skipped', duration: 0 }],
            },
          ],
        },
      ],
    },
  ],
};

let pageUrl;
test.beforeAll(() => {
  // The script reads and writes under ./dashboard, which is ignored by git.
  const root = resolve('.');
  rmSync(join(root, 'dashboard'), { recursive: true, force: true });
  mkdirSync(join(root, 'dashboard', 'input'), { recursive: true });
  writeFileSync(join(root, 'dashboard', 'input', 'playwright.json'), JSON.stringify(report));
  execFileSync('node', [join(root, 'scripts/build-dashboard.js')], {
    cwd: root,
    env: {
      ...process.env,
      RUN_ID: '9',
      RUN_NUMBER: '9',
      RUN_COMMIT: 'a'.repeat(40),
      GITHUB_REPOSITORY: 'o/r',
    },
  });
  pageUrl = pathToFileURL(join(root, 'dashboard', 'site', 'index.html')).href;
});

test.use({ viewport: { width: 390, height: 844 } });

for (const scheme of ['light', 'dark']) {
  test(`E2E dashboard shows the run and has no accessibility violations (${scheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(pageUrl);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('PaisaTrack E2E Dashboard');
    await expect(page.getByText('Failed').first()).toBeVisible();
    await expect(page.getByText('expenses.spec.js')).toBeVisible();
    // The file holds a failure, so it is open and the failing test is listed first.
    await expect(page.getByRole('row').nth(1)).toContainText('exports a CSV');
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(sideways).toBe(false);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}
