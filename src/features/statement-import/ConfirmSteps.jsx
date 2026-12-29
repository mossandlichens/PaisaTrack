import { Link } from 'react-router-dom';
import { Card } from '../../components/ui';
import { newId } from '../../lib/id';
import { makeTemplate } from './templates';
import {
  blockingRows,
  buildExpenses,
  countRows,
  currencyBreakdown,
  estimateBytes,
  skipReasons,
  STORAGE_BUDGET,
} from './preview-rules';

export function ConfirmStep({ state, dispatch, data, main }) {
  const { rows } = state;
  const counts = countRows(rows);
  const account = data.accounts.find((a) => a.id === state.accountId);
  const blocking = blockingRows(rows);
  const breakdown = currencyBreakdown(rows, main);
  const expenses = buildExpenses(rows, { accountId: state.accountId, importId: 'preview', main });
  const tooBig = estimateBytes(data.expenses) + estimateBytes(expenses) > STORAGE_BUDGET;
  const review = rows.filter(
    (r) => r.categorySource === 'other' && r.selected && r.direction !== 'in',
  ).length;

  function run() {
    const importId = newId();
    const built = buildExpenses(rows, { accountId: state.accountId, importId, main });
    const result = { importId, counts: countRows(rows), reasons: skipReasons(rows) };
    data.commitImport(built, {
      id: importId,
      fileName: state.file.name,
      accountId: state.accountId,
      accountName: account?.name ?? '',
      counts: result.counts,
      templateName: state.saveTemplate ? state.templateName.trim() : (state.template?.name ?? ''),
    });
    if (state.saveTemplate && state.templateName.trim()) {
      data.addTemplate(
        makeTemplate({
          name: state.templateName,
          header: state.detection.header,
          mapping: state.mapping,
          options: state.options,
          accountId: state.accountId,
        }),
      );
    }
    dispatch({ type: 'done', result });
  }

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-3 p-5">
        <h3 className="font-display text-xl font-bold">Ready to import</h3>
        <p className="m-0 font-display text-2xl font-bold" data-testid="confirm-headline">
          Import {counts.imported} {counts.imported === 1 ? 'transaction' : 'transactions'} into{' '}
          {account?.name ?? 'your account'}
        </p>
        <p className="m-0 text-[15px] text-muted">
          Currencies: {breakdown.map((b) => `${b.count} in ${b.code}`).join(', ') || 'none'}
        </p>
        <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-[15px]">
          <li>
            {counts.skipped} {counts.skipped === 1 ? 'row is' : 'rows are'} skipped (money in or
            excluded)
          </li>
          <li>
            {counts.duplicates} {counts.duplicates === 1 ? 'duplicate is' : 'duplicates are'} left
            out
          </li>
          {counts.failed > 0 && (
            <li>
              {counts.failed} {counts.failed === 1 ? 'row has' : 'rows have'} errors and will not be
              imported
            </li>
          )}
          {review > 0 && (
            <li>
              {review} {review === 1 ? 'row is' : 'rows are'} in Other and marked “Check category”
            </li>
          )}
        </ul>
      </Card>
      {blocking.length > 0 && (
        <Card className="flex flex-col gap-2 p-5" role="alert">
          <h3 className="font-bold text-danger">Rows with errors</h3>
          <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-sm">
            {blocking.map((r) => (
              <li key={r.id}>
                Row {r.rowNo}: {r.errors[0]}
              </li>
            ))}
          </ul>
          <p className="m-0 text-sm text-muted">Go back to fix these rows or exclude them.</p>
        </Card>
      )}
      {tooBig && (
        <p role="alert" className="m-0 font-semibold text-danger">
          This import is too large for the space this browser gives PaisaTrack. Import a shorter
          period or export and clear old expenses first.
        </p>
      )}
      <Card className="p-5 text-[15px] text-muted">
        You can undo this whole import later from Import history. Nothing from the file is kept:
        only the transactions you import are saved on this device.
      </Card>
      <div className="flex flex-wrap justify-between gap-3">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'go', step: 4 })}
        >
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={blocking.length > 0 || counts.imported === 0 || tooBig}
          onClick={run}
        >
          Import {counts.imported} {counts.imported === 1 ? 'transaction' : 'transactions'}
        </button>
      </div>
    </div>
  );
}

export function SummaryStep({ state, dispatch }) {
  const { counts, reasons } = state.result;
  const cells = [
    ['Total in file', counts.total],
    ['Imported', counts.imported],
    ['Failed', counts.failed],
    ['Skipped', counts.skipped],
    ['Duplicates', counts.duplicates],
  ];
  return (
    <div className="flex flex-col gap-5">
      <p
        role="status"
        className="m-0 rounded-[14px] bg-surface-2 px-5 py-4 text-lg font-bold"
        data-testid="import-result"
      >
        Imported {counts.imported} of {counts.total} transactions
      </p>
      <dl className="m-0 flex flex-wrap gap-3.5">
        {cells.map(([k, n]) => (
          <Card key={k} as="div" className="min-w-[140px] flex-1 p-4">
            <dt className="text-[13px] font-semibold text-muted">{k}</dt>
            <dd
              className="m-0 font-display text-4xl font-bold"
              data-testid={`count-${k.toLowerCase().replace(/ /g, '-')}`}
            >
              {n}
            </dd>
          </Card>
        ))}
      </dl>
      {reasons.length > 0 && (
        <Card className="flex flex-col gap-3 p-5">
          <h3 className="font-display text-xl font-bold">Why some rows were not imported</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Reason</th>
                <th scope="col" className="!text-right">
                  Rows
                </th>
              </tr>
            </thead>
            <tbody>
              {reasons.map((r) => (
                <tr key={r.text}>
                  <td>{r.text}</td>
                  <td className="!text-right">{r.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <div className="flex flex-wrap gap-3">
        <Link to="/expenses" className="btn btn-primary">
          View expenses
        </Link>
        <Link to="/imports" className="btn btn-secondary">
          Import history
        </Link>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'reset' })}
        >
          Import another file
        </button>
      </div>
    </div>
  );
}
