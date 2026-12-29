import { useState } from 'react';
import { Card } from '../../components/ui';
import { CURRENCIES } from '../../lib/currency';
import { mappingProblem } from './wizard-state';
import { dateHelp } from './normalise';
import { DATE_FORMATS } from './parse-values';

const FIELD_NAMES = {
  date: 'Transaction date',
  description: 'Description',
  amount: 'Amount',
  debit: 'Debit (money out)',
  credit: 'Credit (money in)',
  type: 'Transaction type',
  currency: 'Currency',
  reference: 'Reference number',
  category: 'Category',
  balance: 'Account balance',
};

function AccountChoice({ state, dispatch, data, main }) {
  const [adding, setAdding] = useState(data.accounts.length === 0);
  const [form, setForm] = useState({ name: '', currency: main, last4: '' });
  const [error, setError] = useState('');
  function create(e) {
    e.preventDefault();
    if (!form.name.trim()) return setError('Enter an account name');
    const account = data.addAccount(form);
    dispatch({ type: 'account', id: account.id });
    setAdding(false);
    setError('');
  }
  return (
    <Card className="flex flex-col gap-3 p-5">
      <h3 className="font-display text-xl font-bold">Account</h3>
      <p className="m-0 text-[15px] text-muted">Choose the account these transactions belong to.</p>
      {data.accounts.length > 0 && (
        <label className="field-label max-w-sm">
          Import into
          <select
            className="input"
            value={state.accountId}
            onChange={(e) => dispatch({ type: 'account', id: e.target.value })}
          >
            <option value="">Choose an account</option>
            {data.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.currency}
                {a.last4 ? `, •••• ${a.last4}` : ''})
              </option>
            ))}
          </select>
        </label>
      )}
      {!adding && (
        <button
          type="button"
          className="btn btn-secondary self-start"
          onClick={() => setAdding(true)}
        >
          Create an account
        </button>
      )}
      {adding && (
        <form onSubmit={create} className="flex flex-wrap items-end gap-3" aria-label="New account">
          <label className="field-label flex-[2_1_200px]">
            Account name
            <input
              className="input"
              value={form.name}
              aria-invalid={error ? 'true' : undefined}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label className="field-label flex-[1_1_160px]">
            Currency
            <select
              className="input"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </label>
          <label className="field-label flex-[1_1_120px]">
            Last 4 digits (optional)
            <input
              className="input"
              inputMode="numeric"
              maxLength={4}
              value={form.last4}
              onChange={(e) => setForm({ ...form, last4: e.target.value.replace(/\D/g, '') })}
            />
          </label>
          <button type="submit" className="btn btn-primary">
            Add account
          </button>
          {error && (
            <p role="alert" className="m-0 w-full text-sm font-semibold text-danger">
              {error}
            </p>
          )}
        </form>
      )}
    </Card>
  );
}

export default function MapStep(props) {
  const { state, dispatch } = props;
  const { file, mapping, options, method } = state;
  const editable = method === 'manual';
  const problem = mappingProblem(mapping);
  const accountMissing = !state.accountId;
  const start = Math.max(0, (options.firstRow ?? 0) - 1);
  const shown = file.table.slice(start, start + 10);
  const width = Math.max(...shown.map((r) => r.length), 0);
  const fieldOf = (col) => Object.keys(mapping).find((k) => mapping[k] === col) ?? '';
  const flipLabel = 'Money out is';
  const next = () => {
    if (state.saveTemplate && !state.templateName.trim()) return;
    dispatch({ type: 'rows', context: props.rowContext });
  };
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start gap-5">
        <Card className="flex min-w-0 flex-[3_1_560px] flex-col gap-3 p-5">
          <h3 className="font-display text-xl font-bold">
            {editable ? 'First rows of your file' : 'What we detected'}
          </h3>
          {editable ? (
            <p className="m-0 text-[15px] text-muted">
              Choose what each column holds. Date, description and an amount are required.
            </p>
          ) : (
            <p className="m-0 text-[15px] text-muted">
              These columns will be used. To change them, go back and choose manual mapping.
            </p>
          )}
          <div
            className="overflow-x-auto rounded-[10px] border border-line"
            role="region"
            aria-label="Rows of the file"
            tabIndex={0}
          >
            <table className="data-table min-w-[560px]">
              <thead>
                <tr>
                  {Array.from({ length: width }, (_, col) => (
                    <th key={col} scope="col" className="min-w-[150px] align-top">
                      <span className="block text-xs font-medium text-muted">Column {col + 1}</span>
                      {editable ? (
                        <select
                          className="input mt-1 !min-h-[40px] text-sm font-semibold"
                          aria-label={`Column ${col + 1} (${file.table[Math.max(0, state.detection.headerRow)]?.[col] ?? ''}) holds`}
                          value={fieldOf(col)}
                          onChange={(e) => dispatch({ type: 'setMap', col, field: e.target.value })}
                        >
                          <option value="">Not used</option>
                          {Object.entries(FIELD_NAMES).map(([key, name]) => (
                            <option key={key} value={key}>
                              {name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="mt-1 block text-sm font-semibold">
                          {FIELD_NAMES[fieldOf(col)] ?? 'Not used'}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((r, i) => (
                  <tr key={start + i}>
                    {Array.from({ length: width }, (_, c) => (
                      <td key={c}>{r[c]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {problem ? (
            <p role="alert" className="m-0 text-sm font-semibold text-danger">
              {problem}
            </p>
          ) : (
            <p role="status" className="m-0 text-sm font-semibold text-brand-text">
              Date, description and amount are mapped.
            </p>
          )}
        </Card>
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
          <Card className="flex flex-col gap-3 p-5">
            <h3 className="font-display text-xl font-bold">Formats</h3>
            <label className="field-label">
              Date format
              <select
                className="input"
                disabled={!editable}
                value={options.dateFormat}
                onChange={(e) =>
                  dispatch({ type: 'options', changes: { dateFormat: e.target.value } })
                }
              >
                {Object.entries(DATE_FORMATS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="field-label">
              Number format
              <select
                className="input"
                disabled={!editable}
                value={options.decimal}
                onChange={(e) =>
                  dispatch({ type: 'options', changes: { decimal: e.target.value } })
                }
              >
                <option value=".">1,234.56 (decimal point)</option>
                <option value=",">1.234,56 (decimal comma)</option>
              </select>
            </label>
            {options.layout === 'signed' && (
              <label className="field-label">
                {flipLabel}
                <select
                  className="input"
                  disabled={!editable}
                  value={options.flip ? 'positive' : 'negative'}
                  onChange={(e) =>
                    dispatch({ type: 'options', changes: { flip: e.target.value === 'positive' } })
                  }
                >
                  <option value="negative">Negative amounts</option>
                  <option value="positive">Positive amounts</option>
                </select>
              </label>
            )}
            <label className="field-label">
              First transaction row
              <input
                className="input"
                type="number"
                min="1"
                disabled={!editable}
                value={(options.firstRow ?? 0) + 1}
                onChange={(e) =>
                  dispatch({
                    type: 'options',
                    changes: { firstRow: Math.max(0, Number(e.target.value) - 1) },
                  })
                }
              />
              <span className="text-xs font-normal text-muted">
                Lines above it are skipped. The first row of the table above is row {start + 1}.
              </span>
            </label>
            <p className="m-0 text-sm text-muted">
              Dates are read as {dateHelp(options.dateFormat)}.
            </p>
          </Card>
          <Card className="flex flex-col gap-3 p-5">
            <h3 className="font-display text-xl font-bold">Template</h3>
            <label className="flex items-center gap-2.5 text-[15px] font-semibold">
              <input
                type="checkbox"
                className="h-5 w-5"
                checked={state.saveTemplate}
                onChange={(e) =>
                  dispatch({ type: 'template', changes: { saveTemplate: e.target.checked } })
                }
              />
              Save this mapping as a template
            </label>
            {state.saveTemplate && (
              <label className="field-label">
                Template name
                <input
                  className="input"
                  value={state.templateName}
                  aria-invalid={!state.templateName.trim() ? 'true' : undefined}
                  onChange={(e) =>
                    dispatch({ type: 'template', changes: { templateName: e.target.value } })
                  }
                />
              </label>
            )}
          </Card>
        </div>
      </div>
      <AccountChoice {...props} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'go', step: 2 })}
        >
          Back
        </button>
        <div className="flex flex-wrap items-center gap-3">
          {accountMissing && (
            <span role="status" className="text-sm font-semibold text-saffron-text">
              Choose or create an account
            </span>
          )}
          <button
            type="button"
            className="btn btn-primary"
            disabled={
              Boolean(problem) ||
              accountMissing ||
              (state.saveTemplate && !state.templateName.trim())
            }
            onClick={next}
          >
            Next: validate and preview
          </button>
        </div>
      </div>
    </div>
  );
}
