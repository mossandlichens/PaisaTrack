import { useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import { Card, PageHeader } from '../components/ui';
import { useData } from '../context/data-context';
import { useSettings } from '../context/settings-context';
import { CURRENCIES } from '../lib/currency';

function Accounts() {
  const { accounts, addAccount, deleteAccount, updateAccount } = useData();
  const { currency } = useSettings();
  const [form, setForm] = useState({ name: '', currency, last4: '' });
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Enter an account name');
    addAccount(form);
    setForm({ name: '', currency: form.currency, last4: '' });
    setError('');
  };
  return (
    <Card className="flex flex-col gap-4 p-5" aria-labelledby="accounts-h">
      <h2 id="accounts-h" className="font-display text-xl font-bold">
        Bank accounts
      </h2>
      <p className="m-0 text-[15px] text-muted">
        Only the last four digits are kept. PaisaTrack never asks for a full account number.
      </p>
      {accounts.length === 0 ? (
        <p className="m-0 text-muted">No accounts yet.</p>
      ) : (
        <div
          className="relative overflow-x-auto rounded-[10px] border border-line"
          role="region"
          aria-label="Accounts"
          tabIndex={0}
        >
          <table className="data-table min-w-[480px]">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Currency</th>
                <th scope="col">Last digits</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id}>
                  <th scope="row" className="text-left font-medium">
                    <input
                      className="input !min-h-[40px]"
                      aria-label={`Name of ${a.name}`}
                      defaultValue={a.name}
                      onBlur={(e) =>
                        e.target.value.trim() &&
                        e.target.value !== a.name &&
                        updateAccount(a.id, { name: e.target.value })
                      }
                    />
                  </th>
                  <td>{a.currency}</td>
                  <td>{a.last4 ? `•••• ${a.last4}` : '—'}</td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="btn btn-secondary !min-h-[40px]"
                      aria-label={`Delete ${a.name}`}
                      onClick={() => setPendingDelete(a)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <form
        onSubmit={submit}
        className="flex flex-wrap items-end gap-3"
        aria-label="Add an account"
      >
        <label className="field-label flex-[2_1_200px]">
          Name
          <input
            className="input"
            value={form.name}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? 'acc-error' : undefined}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label className="field-label flex-[1_1_180px]">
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
          Last 4 digits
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
          <p id="acc-error" role="alert" className="m-0 w-full text-sm font-semibold text-danger">
            {error}
          </p>
        )}
      </form>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this account?"
        confirmLabel="Delete account"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          deleteAccount(pendingDelete.id);
          setPendingDelete(null);
        }}
      >
        {pendingDelete?.name} will be removed. Its expenses stay, with no account.
      </ConfirmDialog>
    </Card>
  );
}

function Rules() {
  const {
    rules,
    categories,
    addRule,
    deleteRule,
    moveRule,
    templates,
    renameTemplate,
    deleteTemplate,
  } = useData();
  const [form, setForm] = useState({ text: '', categoryId: categories[0]?.id ?? '' });
  const [error, setError] = useState('');
  const [announce, setAnnounce] = useState('');
  const name = (id) => categories.find((c) => c.id === id)?.name;
  const submit = (e) => {
    e.preventDefault();
    if (!form.text.trim()) return setError('Enter the text to look for');
    addRule(form);
    setForm({ ...form, text: '' });
    setError('');
  };
  const move = (r, offset, label) => {
    moveRule(r.id, offset);
    setAnnounce(`${r.text} moved ${label}`);
  };
  return (
    <>
      <Card className="flex flex-col gap-4 p-5" aria-labelledby="rules-h">
        <h2 id="rules-h" className="font-display text-xl font-bold">
          Categorisation rules
        </h2>
        <p className="m-0 text-[15px] text-muted">
          The first matching rule wins. Rules are tried before anything PaisaTrack has learned from
          your past expenses.
        </p>
        <p role="status" className="sr-only">
          {announce}
        </p>
        {rules.length === 0 ? (
          <p className="m-0 text-muted">
            No rules yet. You can also add one from the import preview.
          </p>
        ) : (
          <div
            className="relative overflow-x-auto rounded-[10px] border border-line"
            role="region"
            aria-label="Rules"
            tabIndex={0}
          >
            <table className="data-table min-w-[560px]">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">When the description contains</th>
                  <th scope="col">Category</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rules.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <th scope="row" className="text-left font-medium">
                      {r.text}
                    </th>
                    <td>
                      {name(r.categoryId) ?? (
                        <span className="text-danger">Category no longer exists</span>
                      )}
                    </td>
                    <td>
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          className="btn btn-secondary !min-h-[40px]"
                          disabled={i === 0}
                          aria-label={`Move ${r.text} up`}
                          onClick={() => move(r, -1, 'up')}
                        >
                          Move up
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary !min-h-[40px]"
                          disabled={i === rules.length - 1}
                          aria-label={`Move ${r.text} down`}
                          onClick={() => move(r, 1, 'down')}
                        >
                          Move down
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary !min-h-[40px]"
                          aria-label={`Delete rule ${r.text}`}
                          onClick={() => deleteRule(r.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3" aria-label="Add a rule">
          <label className="field-label flex-[2_1_200px]">
            Text to look for
            <input
              className="input"
              value={form.text}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? 'rule-error' : undefined}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
            />
          </label>
          <label className="field-label flex-[1_1_180px]">
            Category
            <select
              className="input"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-primary">
            Add rule
          </button>
          {error && (
            <p
              id="rule-error"
              role="alert"
              className="m-0 w-full text-sm font-semibold text-danger"
            >
              {error}
            </p>
          )}
        </form>
      </Card>
      <Card className="flex flex-col gap-4 p-5" aria-labelledby="templates-h">
        <h2 id="templates-h" className="font-display text-xl font-bold">
          Saved import templates
        </h2>
        <p className="m-0 text-[15px] text-muted">
          A template remembers how the columns of one bank&apos;s file are laid out. It holds no
          transactions.
        </p>
        {templates.length === 0 ? (
          <p className="m-0 text-muted">
            No templates yet. Save one on the Map columns step of an import.
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {templates.map((t) => (
              <li
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-surface-2 px-4 py-3"
              >
                <input
                  className="input max-w-xs !min-h-[40px]"
                  aria-label={`Name of template ${t.name}`}
                  defaultValue={t.name}
                  onBlur={(e) =>
                    e.target.value.trim() &&
                    e.target.value !== t.name &&
                    renameTemplate(t.id, e.target.value)
                  }
                />
                <button
                  type="button"
                  className="btn btn-secondary !min-h-[40px]"
                  aria-label={`Delete template ${t.name}`}
                  onClick={() => deleteTemplate(t.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

export default function AccountsRules() {
  return (
    <>
      <PageHeader
        title="Accounts and rules"
        subtitle="Where imported transactions go, and how they are categorised."
      />
      <Accounts />
      <Rules />
    </>
  );
}
