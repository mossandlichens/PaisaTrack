// Builds the E2E Dashboard from one run on main and the runs before it.
// GitHub passes the run as variables. A run without a report stopped before its tests had finished.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { addRun, readRun } from './lib/dashboard-run.js';
import { dashboardPage } from './lib/dashboard-page.js';

const {
  RUN_ID,
  RUN_NUMBER,
  RUN_STARTED_AT = '',
  RUN_COMMIT = '',
  GITHUB_REPOSITORY = '',
} = process.env;
const readJson = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined);

const run = readRun(
  {
    id: Number(RUN_ID),
    number: Number(RUN_NUMBER),
    startedAt: RUN_STARTED_AT || new Date().toISOString(),
    commit: RUN_COMMIT,
  },
  readJson('dashboard/input/playwright.json'),
);
const earlier = readJson('dashboard/input/history.json');
const history = addRun(Array.isArray(earlier) ? earlier : [], run);
const page = dashboardPage({
  history,
  repository: GITHUB_REPOSITORY,
  style: readFileSync('scripts/lib/dashboard.css', 'utf8'),
});

mkdirSync('dashboard/site', { recursive: true });
writeFileSync('dashboard/history.json', JSON.stringify(history));
writeFileSync('dashboard/site/index.html', page);
console.log(`The dashboard shows ${history.length} runs, up to run ${run.number}`);
