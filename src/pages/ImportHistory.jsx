import { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import { ButtonLink, Card, EmptyState, PageHeader } from '../components/ui';
import { useData } from '../context/data-context';

export default function ImportHistory() {
  const { imports, undoImport, editedInImport } = useData();
  const [pending, setPending] = useState(null);
  const [announce, setAnnounce] = useState('');
  const edited = pending ? editedInImport(pending.id) : 0;
  return (
    <>
      <PageHeader
        title="Import history"
        subtitle="Every import, newest first. Undo removes the whole import."
      >
        <ButtonLink to="/import" icon="upload">
          Import statement
        </ButtonLink>
      </PageHeader>
      <p role="status" className="sr-only">
        {announce}
      </p>
      {imports.length === 0 ? (
        <EmptyState
          title="No imports yet"
          action={
            <ButtonLink to="/import" icon="upload">
              Import statement
            </ButtonLink>
          }
        >
          Statements you import will be listed here, and you can undo any of them.
        </EmptyState>
      ) : (
        <Card className="min-w-0 p-0">
          <div className="relative overflow-x-auto" role="region" aria-label="Imports" tabIndex={0}>
            <table className="data-table min-w-[720px]">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">File</th>
                  <th scope="col">Account</th>
                  <th scope="col">Result</th>
                  <th scope="col">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {imports.map((r) => (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap text-muted">
                      {new Date(r.at).toLocaleString()}
                    </td>
                    <th scope="row" className="text-left font-medium">
                      {r.fileName}
                    </th>
                    <td>{r.accountName || '—'}</td>
                    <td>
                      {r.counts.imported} imported · {r.counts.failed} failed · {r.counts.skipped}{' '}
                      skipped · {r.counts.duplicates} duplicates
                    </td>
                    <td className="text-right">
                      {r.undone ? (
                        <span className="inline-flex rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold">
                          Undone
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-secondary !min-h-[40px]"
                          aria-label={`Undo import ${r.fileName}`}
                          onClick={() => setPending(r)}
                        >
                          Undo import
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <p className="m-0 text-sm text-muted">
        Need to manage where imports go? See{' '}
        <Link to="/accounts" className="font-semibold underline">
          Accounts and rules
        </Link>
        .
      </p>
      <ConfirmDialog
        open={Boolean(pending)}
        title="Undo this import?"
        confirmLabel="Undo import"
        onCancel={() => setPending(null)}
        onConfirm={() => {
          undoImport(pending.id);
          setAnnounce(`Import of ${pending.fileName} undone`);
          setPending(null);
        }}
      >
        <p className="m-0">
          This removes the {pending?.counts.imported} transactions imported from {pending?.fileName}
          . Expenses you added yourself are not touched.
        </p>
        {edited > 0 && (
          <p role="alert" className="mb-0 mt-3 font-semibold text-danger">
            {edited} of these {edited === 1 ? 'expense was' : 'expenses were'} edited since the
            import.
          </p>
        )}
      </ConfirmDialog>
    </>
  );
}
