import { useMemo, useState } from 'react';
import { Card } from '../../components/ui';
import { formatDate } from '../../lib/format';
import { formatMoney, CURRENCIES } from '../../lib/currency';
import { blockingRows, countRows, needsReview, rowState } from './preview-rules';
import { normaliseText } from './categorise';

const PAGE = 100;
const FILTERS = [
  ['all', 'All', () => true],
  ['errors', 'Errors', (r) => r.errors.length > 0],
  ['duplicates', 'Duplicates', (r) => Boolean(r.duplicate)],
  ['excluded', 'Excluded', (r) => !r.selected],
  ['review', 'Needs review', needsReview],
];

function Status({ row }) {
  const state = rowState(row);
  const tone =
    {
      ready: 'bg-[var(--ok-bg,#DFF3EA)] text-[var(--ok-fg,#0A4F3D)]',
      error: 'bg-[var(--bad-bg,#FDE8E8)] text-[var(--bad-fg,#9B1C1C)]',
      duplicate: 'bg-[var(--warn-bg,#FDEBDD)] text-[var(--warn-fg,#7A2E05)]',
    }[state] ?? 'bg-surface-2 text-ink';
  const label = {
    ready: 'Ready',
    error: 'Error',
    duplicate: 'Duplicate',
    excluded: 'Excluded',
    'money-in': 'Skipped: money in',
  }[state];
  return (
    <div className="flex flex-col items-start gap-1">
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone}`}
      >
        {label}
      </span>
      {row.duplicate && <span className="text-xs font-semibold">{row.duplicate.text}</span>}
      {needsReview(row) && <span className="text-xs font-semibold">Check category</span>}
      {row.errors.map((e) => (
        <span key={e} className="text-xs font-semibold text-danger">
          {e}
        </span>
      ))}
      {row.warnings.map((w) => (
        <span key={w} className="text-xs font-semibold">
          {w}
        </span>
      ))}
    </div>
  );
}

function EditCells({ row, data, main, onSave, onCancel }) {
  const [v, setV] = useState({
    date: row.date ?? '',
    description: row.description,
    amount: row.amount ?? '',
    currency: row.currency || main,
    rate: row.rate,
    categoryId: row.categoryId,
    always: false,
    ruleText:
      normaliseText(row.description)
        .split(' ')
        .find((w) => w.length >= 3 && !/^\d+$/.test(w)) ?? '',
  });
  const set = (k) => (e) =>
    setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const label = `row ${row.rowNo}`;
  return (
    <>
      <td data-label="Date">
        <input
          type="date"
          className="input !min-h-[40px]"
          aria-label={`Date, ${label}`}
          value={v.date}
          onChange={set('date')}
        />
      </td>
      <td data-label="Description">
        <input
          className="input !min-h-[40px]"
          aria-label={`Description, ${label}`}
          value={v.description}
          onChange={set('description')}
        />
      </td>
      <td data-label="Amount">
        <input
          className="input !min-h-[40px]"
          inputMode="decimal"
          aria-label={`Amount, ${label}`}
          value={v.amount}
          onChange={set('amount')}
        />
        {v.currency !== main && (
          <input
            className="input mt-1 !min-h-[40px]"
            inputMode="decimal"
            aria-label={`Exchange rate, 1 ${v.currency} in ${main}, ${label}`}
            placeholder={`1 ${v.currency} = ? ${main}`}
            value={v.rate}
            onChange={set('rate')}
          />
        )}
      </td>
      <td data-label="Currency">
        <select
          className="input !min-h-[40px]"
          aria-label={`Currency, ${label}`}
          value={v.currency}
          onChange={set('currency')}
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code}
            </option>
          ))}
        </select>
      </td>
      <td data-label="Category">
        <select
          className="input !min-h-[40px]"
          aria-label={`Category, ${label}`}
          value={v.categoryId}
          onChange={set('categoryId')}
        >
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <label className="mt-1 flex items-center gap-2 text-xs font-semibold">
          <input type="checkbox" className="h-4 w-4" checked={v.always} onChange={set('always')} />
          Always categorise like this
        </label>
        {v.always && (
          <label className="field-label mt-1 text-xs">
            When the description contains
            <input className="input !min-h-[40px]" value={v.ruleText} onChange={set('ruleText')} />
          </label>
        )}
      </td>
      <td data-label="Status">
        <Status row={row} />
      </td>
      <td data-label="Actions">
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary !min-h-[40px]" onClick={() => onSave(v)}>
            Save
          </button>
          <button type="button" className="btn btn-secondary !min-h-[40px]" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </td>
    </>
  );
}

export default function PreviewStep({ state, dispatch, data, main }) {
  const { rows, picked, filter, page } = state;
  const [editing, setEditing] = useState(null);
  const [bulkCategory, setBulkCategory] = useState('');
  const [announce, setAnnounce] = useState('');
  const test = FILTERS.find((f) => f[0] === filter)[2];
  const shown = useMemo(() => rows.filter(test), [rows, test]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  const current = Math.min(page, pages - 1);
  const visible = shown.slice(current * PAGE, (current + 1) * PAGE);
  const counts = countRows(rows);
  const blocking = blockingRows(rows);
  const catName = (id) => data.categories.find((c) => c.id === id)?.name ?? '';
  const filterCount = (t) => rows.filter(t).length;

  function save(row, v) {
    const amount = v.amount === '' ? null : Number(String(v.amount).replace(',', '.'));
    dispatch({
      type: 'editRow',
      id: row.id,
      main,
      changes: {
        date: v.date || null,
        description: v.description,
        amount: Number.isNaN(amount) ? null : amount,
        currency: v.currency,
        rate: v.rate,
        categoryId: v.categoryId,
      },
    });
    if (v.always && v.ruleText.trim()) {
      const text = v.ruleText.trim();
      data.addRule({ text, categoryId: v.categoryId });
      // The new rule applies to the other rows of this file straight away.
      const needle = normaliseText(text);
      dispatch({
        type: 'setRows',
        rows: rows.map((r) =>
          r.id === row.id
            ? {
                ...r,
                date: v.date || null,
                description: v.description,
                amount: Number.isNaN(amount) ? null : amount,
                currency: v.currency,
                rate: v.rate,
                categoryId: v.categoryId,
                categorySource: 'user',
                edited: true,
                errors: [],
              }
            : r.categorySource !== 'user' && ` ${normaliseText(r.description)} `.includes(needle)
              ? { ...r, categoryId: v.categoryId, categorySource: 'rule' }
              : r,
        ),
      });
      // Revalidate the edited row through the normal path.
      dispatch({ type: 'editRow', id: row.id, main, changes: {} });
      setAnnounce(`Rule added: ${text} → ${catName(v.categoryId)}`);
    }
    setEditing(null);
  }

  const applyBulk = () => {
    if (!bulkCategory) return;
    dispatch({
      type: 'setRows',
      rows: rows.map((r) =>
        picked.includes(r.id)
          ? { ...r, categoryId: bulkCategory, categorySource: 'user', edited: true }
          : r,
      ),
    });
    setAnnounce(`${picked.length} rows set to ${catName(bulkCategory)}`);
  };
  const setIncluded = (ids, selected) =>
    dispatch({
      type: 'setRows',
      rows: rows.map((r) => (ids.includes(r.id) && r.direction !== 'in' ? { ...r, selected } : r)),
    });

  return (
    <div className="flex flex-col gap-5">
      <dl className="m-0 flex flex-wrap gap-3">
        {[
          ['Rows', counts.total],
          ['Ready', counts.imported],
          ['Errors', rows.filter((r) => r.errors.length).length],
          ['Duplicates', rows.filter((r) => r.duplicate).length],
          ['Money in (skipped)', rows.filter((r) => r.direction === 'in').length],
        ].map(([k, n]) => (
          <Card key={k} as="div" className="min-w-[120px] flex-1 px-4 py-3">
            <dt className="text-xs font-semibold text-muted">{k}</dt>
            <dd className="m-0 font-display text-2xl font-bold">{n}</dd>
          </Card>
        ))}
      </dl>
      <Card className="flex flex-col gap-4 p-5">
        <div role="group" aria-label="Show rows" className="flex flex-wrap gap-2">
          {FILTERS.map(([key, name, t]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              className={`rounded-full border px-3.5 py-2 text-sm ${filter === key ? 'border-2 border-brand bg-surface-2 font-bold' : 'border-line-strong'}`}
              onClick={() => dispatch({ type: 'filter', filter: key })}
            >
              {name} ({filterCount(t)})
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3 rounded-[10px] bg-surface-2 p-3">
          <strong className="text-sm" role="status">
            {picked.length} rows selected
          </strong>
          <label className="field-label min-w-[160px]">
            Set category
            <select
              className="input !min-h-[40px]"
              value={bulkCategory}
              onChange={(e) => setBulkCategory(e.target.value)}
            >
              <option value="">Choose a category</option>
              {data.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="btn btn-secondary !min-h-[40px]"
            disabled={!picked.length || !bulkCategory}
            onClick={applyBulk}
          >
            Apply
          </button>
          <button
            type="button"
            className="btn btn-secondary !min-h-[40px]"
            disabled={!picked.length}
            onClick={() => setIncluded(picked, false)}
          >
            Exclude selected
          </button>
          <button
            type="button"
            className="btn btn-secondary !min-h-[40px]"
            disabled={!picked.length}
            onClick={() => setIncluded(picked, true)}
          >
            Include selected
          </button>
        </div>
        <p role="status" className="sr-only">
          {announce}
        </p>
        <div
          className="relative overflow-x-auto rounded-[10px] border border-line"
          role="region"
          aria-label="Transactions"
          tabIndex={0}
        >
          <table className="data-table preview-table min-w-[900px]">
            <thead>
              <tr>
                <th scope="col" className="w-10">
                  <input
                    type="checkbox"
                    className="h-5 w-5"
                    aria-label="Select all rows on this page"
                    checked={visible.length > 0 && visible.every((r) => picked.includes(r.id))}
                    onChange={(e) =>
                      dispatch({
                        type: 'pickMany',
                        ids: e.target.checked ? visible.map((r) => r.id) : [],
                      })
                    }
                  />
                </th>
                <th scope="col">Date</th>
                <th scope="col">Description</th>
                <th scope="col" className="!text-right">
                  Amount
                </th>
                <th scope="col">Currency</th>
                <th scope="col">Category</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-muted">
                    No rows match this filter.
                  </td>
                </tr>
              )}
              {visible.map((r) => (
                <tr key={r.id} data-state={rowState(r)}>
                  <td data-label="Select">
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      aria-label={`Select row ${r.rowNo}: ${r.description}`}
                      checked={picked.includes(r.id)}
                      onChange={() => dispatch({ type: 'pick', id: r.id })}
                    />
                  </td>
                  {editing === r.id ? (
                    <EditCells
                      row={r}
                      data={data}
                      main={main}
                      onSave={(v) => save(r, v)}
                      onCancel={() => setEditing(null)}
                    />
                  ) : (
                    <>
                      <td data-label="Date" className="whitespace-nowrap">
                        {r.date ? formatDate(r.date) : r.dateText || '—'}
                      </td>
                      <td data-label="Description">{r.description}</td>
                      <td
                        data-label="Amount"
                        className="whitespace-nowrap !text-right tabular-nums"
                      >
                        {r.amount === null ? '—' : formatMoney(r.amount, r.currency || main)}
                        {r.currency && r.currency !== main && r.direction !== 'in' && (
                          <div className="text-xs text-muted">
                            {Number(r.rate) > 0 ? `Rate ${r.rate}` : 'Rate needed'}
                          </div>
                        )}
                      </td>
                      <td data-label="Currency">{r.currency || main}</td>
                      <td data-label="Category">
                        {r.direction === 'in' ? '—' : catName(r.categoryId)}
                      </td>
                      <td data-label="Status">
                        <Status row={r} />
                      </td>
                      <td data-label="Actions">
                        <div className="flex flex-wrap gap-2">
                          {r.direction !== 'in' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-secondary !min-h-[40px]"
                                aria-label={`Edit row ${r.rowNo}: ${r.description}`}
                                onClick={() => setEditing(r.id)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary !min-h-[40px]"
                                aria-label={`${r.selected ? 'Exclude' : 'Include'} row ${r.rowNo}: ${r.description}`}
                                onClick={() => dispatch({ type: 'toggleSelected', id: r.id })}
                              >
                                {r.selected ? 'Exclude' : 'Include'}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <span>
            {shown.length === 0
              ? 'No rows'
              : `Rows ${current * PAGE + 1}–${Math.min(shown.length, (current + 1) * PAGE)} of ${shown.length}`}{' '}
            · Page {current + 1} of {pages}
          </span>
          <span className="flex gap-2">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={current === 0}
              onClick={() => dispatch({ type: 'page', page: current - 1 })}
            >
              Previous page
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={current >= pages - 1}
              onClick={() => dispatch({ type: 'page', page: current + 1 })}
            >
              Next page
            </button>
          </span>
        </div>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'go', step: 3 })}
        >
          Back
        </button>
        <div className="flex flex-wrap items-center gap-3">
          {blocking.length > 0 && (
            <span role="alert" className="text-sm font-bold text-danger">
              Fix or exclude {blocking.length} {blocking.length === 1 ? 'row' : 'rows'} with errors
            </span>
          )}
          <button
            type="button"
            className="btn btn-primary"
            disabled={blocking.length > 0 || counts.imported === 0}
            onClick={() => dispatch({ type: 'go', step: 5 })}
          >
            Next: confirm
          </button>
        </div>
      </div>
    </div>
  );
}
