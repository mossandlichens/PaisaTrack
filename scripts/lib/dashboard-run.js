// Pure functions for the E2E Dashboard: read a Playwright JSON report, keep a short history of runs.

const LONGEST_HISTORY = 20;

/** Walks the nested suites of a Playwright JSON report and returns one row for every test. */
export function readTests(report) {
  const rows = [];
  const walk = (suite, file) => {
    const where = suite.file || file;
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        const results = test.results ?? [];
        const last = results.at(-1);
        const status = statusOf(test.status, last?.status);
        rows.push({
          file: where || spec.file || 'unknown',
          title: [spec.title].join(' '),
          project: test.projectName || '',
          status,
          milliseconds: results.reduce((sum, r) => sum + (r.duration || 0), 0),
          retries: Math.max(0, results.length - 1),
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, where);
  };
  for (const suite of report.suites ?? []) walk(suite, suite.file);
  return rows;
}

function statusOf(testStatus, lastResult) {
  if (testStatus === 'skipped' || lastResult === 'skipped') return 'skipped';
  if (testStatus === 'flaky') return 'flaky';
  if (testStatus === 'expected') return 'passed';
  return 'failed';
}

/** Without a complete report the run stopped before its tests had finished. */
export function readRun(info, report) {
  const base = { id: info.id, number: info.number, startedAt: info.startedAt, commit: info.commit };
  if (!report || (report.errors ?? []).length > 0) return { ...base, kind: 'stopped' };
  const tests = readTests(report);
  if (tests.length === 0) return { ...base, kind: 'stopped' };
  return { ...base, kind: 'finished', milliseconds: report.stats?.duration ?? 0, tests };
}

export function addRun(history, added) {
  return [...history.filter(({ id }) => id !== added.id), added]
    .sort((a, b) => a.number - b.number)
    .slice(-LONGEST_HISTORY);
}

export function countTests(run) {
  const count = (s) => run.tests.filter((t) => t.status === s).length;
  return {
    passed: count('passed'),
    failed: count('failed'),
    flaky: count('flaky'),
    skipped: count('skipped'),
  };
}

export function outcomeOf(run) {
  if (run.kind === 'stopped') return 'stopped';
  const { failed, flaky } = countTests(run);
  if (failed > 0) return 'failed';
  return flaky > 0 ? 'flaky' : 'passed';
}

/** The middle time of a test in earlier runs, to show whether it is getting slow. */
export function usualMilliseconds(earlier, test) {
  const times = earlier
    .flatMap((r) => (r.kind === 'finished' ? r.tests : []))
    .filter(
      (t) =>
        t.file === test.file &&
        t.title === test.title &&
        t.project === test.project &&
        t.status === 'passed',
    )
    .map((t) => t.milliseconds)
    .sort((a, b) => a - b);
  return times.length === 0 ? undefined : times[Math.floor(times.length / 2)];
}
