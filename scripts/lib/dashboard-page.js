import { countTests, outcomeOf, usualMilliseconds } from './dashboard-run.js';

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const seconds = (ms) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
const LABEL = {
  passed: 'Passed',
  failed: 'Failed',
  flaky: 'Flaky',
  skipped: 'Skipped',
  stopped: 'Stopped',
};
const ICON = { passed: '✓', failed: '✕', flaky: '!', skipped: '–', stopped: '■' };
const badge = (s) =>
  `<span class="badge ${s}"><span aria-hidden="true">${ICON[s]}</span> ${LABEL[s]}</span>`;

/** One bar for each run: height is the share of passing tests, shape and text carry the outcome. */
function trend(history, repository) {
  const bars = history
    .map((r) => {
      const o = outcomeOf(r);
      const pct =
        r.kind === 'finished' ? Math.round((countTests(r).passed / r.tests.length) * 100) : 0;
      const label = `Run ${r.number}: ${LABEL[o]}${r.kind === 'finished' ? `, ${pct}% passed` : ''}`;
      const link = repository ? `https://github.com/${repository}/actions/runs/${r.id}` : '#';
      return `<li><a href="${esc(link)}" aria-label="${esc(label)}" title="${esc(label)}"><span class="bar ${o}" style="height:${Math.max(pct, 6)}%"></span><span class="n">${r.number}</span></a></li>`;
    })
    .join('');
  return `<ol class="trend" aria-label="Last ${history.length} runs, oldest first">${bars}</ol>`;
}

export function dashboardPage({ history, repository = '', style = '' }) {
  const latest = history.at(-1);
  const earlier = history.slice(0, -1);
  const o = latest ? outcomeOf(latest) : 'stopped';
  let body;
  if (!latest) {
    body = '<p>No runs yet.</p>';
  } else if (latest.kind === 'stopped') {
    body = `<p role="status">Run ${latest.number} stopped before its tests had finished, so it has no results.</p>`;
  } else {
    const c = countTests(latest);
    const cards = [
      ['Tests', latest.tests.length],
      ['Passed', c.passed],
      ['Failed', c.failed],
      ['Flaky', c.flaky],
      ['Skipped', c.skipped],
      ['Duration', seconds(latest.milliseconds)],
    ]
      .map(([k, v]) => `<div class="card"><dt>${k}</dt><dd>${v}</dd></div>`)
      .join('');
    const files = [...new Set(latest.tests.map((t) => t.file))].sort();
    const groups = files
      .map((file) => {
        const tests = latest.tests
          .filter((t) => t.file === file)
          .sort(
            (a, b) =>
              (a.status === 'passed') - (b.status === 'passed') || a.title.localeCompare(b.title),
          );
        const fc = tests.filter((t) => t.status === 'failed').length;
        const rows = tests
          .map((t) => {
            const usual = usualMilliseconds(earlier, t);
            const slow = usual !== undefined && t.milliseconds > usual * 2 && t.milliseconds > 1000;
            return `<tr><td>${badge(t.status)}</td><th scope="row">${esc(t.title)}</th><td>${esc(t.project)}</td><td class="num">${seconds(t.milliseconds)}${slow ? ` <span class="slow">slower than the usual ${seconds(usual)}</span>` : ''}</td><td class="num">${t.retries || ''}</td></tr>`;
          })
          .join('');
        return `<details${fc ? ' open' : ''}><summary><strong>${esc(file)}</strong> <span class="muted">${tests.length} tests${fc ? `, ${fc} failed` : ''}</span></summary><div class="scroll" tabindex="0" role="region" aria-label="Tests in ${esc(file)}"><table><thead><tr><th scope="col">Result</th><th scope="col">Test</th><th scope="col">Browser</th><th scope="col" class="num">Time</th><th scope="col" class="num">Retries</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
      })
      .join('');
    body = `<dl class="cards">${cards}</dl><h2>Last ${history.length} runs</h2>${trend(history, repository)}<h2>Tests by file</h2>${groups}`;
  }
  const commit = latest?.commit
    ? `<a href="https://github.com/${esc(repository)}/commit/${esc(latest.commit)}">${esc(latest.commit.slice(0, 7))}</a>`
    : '';
  const run =
    latest && repository
      ? `<a href="https://github.com/${esc(repository)}/actions/runs/${latest.id}">run ${latest.number}</a>`
      : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>PaisaTrack E2E Dashboard</title><style>${style}</style></head>
<body><a class="skip" href="#main">Skip to main content</a>
<header><h1>PaisaTrack E2E Dashboard</h1><p>${latest ? `${badge(o)} · ${run} · ${commit} · ${esc(new Date(latest.startedAt).toUTCString())}` : ''}</p><p><a href="../">Open the app</a></p></header>
<main id="main">${body}</main></body></html>`;
}
