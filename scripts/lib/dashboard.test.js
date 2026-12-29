import { describe, expect, it } from 'vitest';
import {
  addRun,
  countTests,
  outcomeOf,
  readRun,
  readTests,
  usualMilliseconds,
} from './dashboard-run.js';
import { dashboardPage } from './dashboard-page.js';

const report = {
  stats: { duration: 5000 },
  errors: [],
  suites: [
    {
      file: 'expenses.spec.js',
      suites: [
        {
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
              title: 'filters',
              tests: [
                {
                  projectName: 'webkit',
                  status: 'flaky',
                  results: [
                    { status: 'failed', duration: 400 },
                    { status: 'passed', duration: 500 },
                  ],
                },
              ],
            },
          ],
        },
      ],
      specs: [
        {
          title: 'exports',
          tests: [
            {
              projectName: 'chromium',
              status: 'unexpected',
              results: [{ status: 'failed', duration: 100 }],
            },
          ],
        },
      ],
    },
    {
      file: 'mobile.spec.js',
      specs: [
        {
          title: 'skips on desktop',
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
const info = { id: 1, number: 1, startedAt: '2026-12-29T00:00:00.000Z', commit: 'a'.repeat(40) };

describe('dashboard run', () => {
  it('UT-D1 reads passed, flaky, failed and skipped tests from nested suites', () => {
    const rows = readTests(report);
    expect(rows.map((r) => r.status).sort()).toEqual(['failed', 'flaky', 'passed', 'skipped']);
    expect(rows.find((r) => r.title === 'filters')).toMatchObject({
      file: 'expenses.spec.js',
      retries: 1,
      milliseconds: 900,
    });
  });
  it('UT-D2 a report with errors or no tests means the run stopped', () => {
    expect(readRun(info, undefined).kind).toBe('stopped');
    expect(readRun(info, { ...report, errors: [{}] }).kind).toBe('stopped');
    expect(readRun(info, { suites: [] }).kind).toBe('stopped');
  });
  it('UT-D3 counts and outcome', () => {
    const run = readRun(info, report);
    expect(countTests(run)).toEqual({ passed: 1, failed: 1, flaky: 1, skipped: 1 });
    expect(outcomeOf(run)).toBe('failed');
  });
  it('UT-D4 keeps the last 20 runs and replaces a restarted run', () => {
    let h = [];
    for (let i = 1; i <= 25; i++) h = addRun(h, { ...info, id: i, number: i, kind: 'stopped' });
    expect(h).toHaveLength(20);
    expect(h[0].number).toBe(6);
    h = addRun(h, { ...info, id: 25, number: 25, kind: 'finished', milliseconds: 1, tests: [] });
    expect(h).toHaveLength(20);
    expect(h.at(-1).kind).toBe('finished');
  });
  it('UT-D5 usual time is the middle of earlier passes', () => {
    const t = {
      file: 'a',
      title: 'x',
      project: 'c',
      status: 'passed',
      milliseconds: 1,
      retries: 0,
    };
    const earlier = [100, 300, 200].map((m, i) => ({
      ...info,
      id: i,
      number: i,
      kind: 'finished',
      milliseconds: 1,
      tests: [{ ...t, milliseconds: m }],
    }));
    expect(usualMilliseconds(earlier, t)).toBe(200);
  });
});

describe('dashboard page', () => {
  it('UT-D6 shows results as text, escapes markup and opens files with failures', () => {
    const bad = {
      ...report,
      suites: [
        {
          file: 'x.spec.js',
          specs: [
            {
              title: '<img src=x onerror=alert(1)>',
              tests: [
                {
                  projectName: 'c',
                  status: 'unexpected',
                  results: [{ status: 'failed', duration: 1 }],
                },
              ],
            },
          ],
        },
      ],
    };
    const html = dashboardPage({ history: [readRun(info, bad)], repository: 'o/r' });
    expect(html).toContain('&lt;img src=x');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('<details open>');
    expect(html).toContain('Failed');
    expect(html).toContain('<h1>');
  });
  it('UT-D7 says so when the latest run stopped', () => {
    expect(dashboardPage({ history: [readRun(info, undefined)] })).toContain(
      'stopped before its tests had finished',
    );
  });
});
