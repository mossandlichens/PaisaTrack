import { useRef, useState } from 'react';
import { Card } from '../../components/ui';
import Icon from '../../components/Icon';
import { downloadText } from '../../lib/download';
import { readCsv } from './read-csv';
import { sniffType, checkFile, checkRows, TYPE_NAMES } from './sniff';
import { sampleCsv } from './sample-file';
import { dateHelp } from './normalise';

function decode(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    // Many banks still export Windows-1252 text.
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

export const NEXT_UPDATE =
  'Excel and PDF files are not supported yet. In your bank or in Excel, save or download the statement as CSV and choose that file.';

export default function UploadStep({ state, dispatch, data, main }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);

  async function read(file) {
    dispatch({ type: 'reading', name: file.name });
    try {
      const buffer = await file.arrayBuffer();
      const type = sniffType(new Uint8Array(buffer));
      const problem = checkFile({ size: file.size, type });
      if (problem) return dispatch({ type: 'failed', message: problem });
      if (type !== 'csv') return dispatch({ type: 'failed', message: NEXT_UPDATE });
      const { rows } = readCsv(decode(buffer));
      const tooMany = checkRows(rows.length);
      if (tooMany) return dispatch({ type: 'failed', message: tooMany });
      if (rows.length < 2)
        return dispatch({
          type: 'failed',
          message: 'The file could not be read as a statement. Choose another file.',
        });
      dispatch({
        type: 'loaded',
        name: file.name,
        table: rows,
        currency: main,
        templates: data.templates,
      });
    } catch {
      dispatch({ type: 'failed', message: 'The file could not be read. Choose another file.' });
    }
  }

  const ready = state.file.kind === 'ready';
  const sample = () =>
    downloadText('paisatrack-sample-import.csv', sampleCsv({ categories: data.categories, main }));
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[3_1_420px] flex-col gap-5">
        <Card className="flex flex-col gap-4 p-5">
          <h3 className="font-display text-xl font-bold">Choose your statement</h3>
          <div
            className={`flex flex-col items-center gap-2.5 rounded-[14px] border-2 border-dashed px-4 py-9 text-center ${over ? 'border-brand bg-surface-2' : 'border-line-strong'}`}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              if (e.dataTransfer.files[0]) read(e.dataTransfer.files[0]);
            }}
          >
            <Icon name="upload" size={32} />
            <strong className="text-[17px]">Drop a file here, or choose one</strong>
            <p className="m-0 text-[15px] text-muted">
              {TYPE_NAMES} · up to 10 MB or 20,000 rows. CSV works today.
            </p>
            <input
              ref={input}
              id="statement-file"
              type="file"
              accept=".csv,.txt,.xlsx,.xls,.pdf,text/csv"
              className="sr-only"
              onChange={(e) => e.target.files[0] && read(e.target.files[0])}
            />
            <label htmlFor="statement-file" className="btn btn-primary cursor-pointer">
              <Icon name="upload" /> Choose file
            </label>
          </div>
          <p className="m-0 flex items-center gap-2 text-sm text-muted">
            <Icon name="settings" size={16} />
            Your file is read in this browser only. It is never uploaded or stored.
          </p>
          {state.file.kind === 'reading' && <p role="status">Reading {state.file.name}…</p>}
          {state.file.kind === 'failed' && (
            <p role="alert" className="m-0 font-semibold text-danger">
              {state.file.message}
            </p>
          )}
          {ready && (
            <p role="status" className="m-0 font-semibold text-brand-text">
              {state.file.name}: {state.file.table.length.toLocaleString('en-US')} rows read.
            </p>
          )}
        </Card>
      </div>
      <Card className="flex min-w-0 flex-[2_1_340px] flex-col gap-4 p-5">
        <h3 className="font-display text-xl font-bold">Your file should look like this</h3>
        <p className="m-0 text-[15px] text-muted">
          Banks use different layouts. Automatic import recognises most of them. If yours is not
          recognised, map the columns yourself.
        </p>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[420px]" aria-label="Expected columns">
            <thead>
              <tr>
                <th scope="col">Column</th>
                <th scope="col">What it holds</th>
                <th scope="col">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="text-left">
                  date
                </th>
                <td>Transaction date ({dateHelp('YMD')} works best)</td>
                <td>2026-12-25</td>
              </tr>
              <tr>
                <th scope="row" className="text-left">
                  amount
                </th>
                <td>One signed column, or debit and credit columns</td>
                <td>-640.00</td>
              </tr>
              <tr>
                <th scope="row" className="text-left">
                  currency
                </th>
                <td>Optional. Falls back to the account&apos;s currency</td>
                <td>EUR</td>
              </tr>
              <tr>
                <th scope="row" className="text-left">
                  category
                </th>
                <td>Optional. A name you already use</td>
                <td>Food</td>
              </tr>
              <tr>
                <th scope="row" className="text-left">
                  note
                </th>
                <td>Description or narration</td>
                <td>Swiggy dinner</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="m-0 text-sm text-muted">
          Money in (credits) is skipped, because PaisaTrack tracks spending.
        </p>
        <button type="button" className="btn btn-secondary self-start" onClick={sample}>
          <Icon name="download" /> Download sample file
        </button>
      </Card>
      <div className="flex w-full justify-end gap-3">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!ready}
          onClick={() => dispatch({ type: 'go', step: 2 })}
        >
          Next: choose method
        </button>
      </div>
    </div>
  );
}
