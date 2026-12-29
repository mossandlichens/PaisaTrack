import { Card } from '../../components/ui';
import { dateHelp } from './normalise';

function Choice({ checked, onChange, title, children, id }) {
  return (
    <label
      htmlFor={id}
      className={`flex flex-[1_1_320px] cursor-pointer gap-3.5 rounded-[14px] border p-5 ${checked ? 'border-2 border-brand bg-surface-2' : 'border-line-strong bg-surface'}`}
    >
      <input
        id={id}
        type="radio"
        name="method"
        checked={checked}
        onChange={onChange}
        className="mt-1 h-5 w-5 shrink-0"
      />
      <span className="flex flex-col gap-1.5">
        <strong className="text-[17px]">{title}</strong>
        {children}
      </span>
    </label>
  );
}

export default function MethodStep({ state, dispatch }) {
  const { detection: d, template, method, file } = state;
  const auto = method === 'auto';
  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-1 p-5">
        <p className="m-0 font-display text-lg font-bold">File: {file.name}</p>
        <p className="m-0 text-[15px] text-muted">
          {file.table.length.toLocaleString('en-US')} rows
        </p>
      </Card>
      <fieldset className="m-0 flex flex-wrap gap-4 border-0 p-0">
        <legend className="mb-3 p-0 text-base font-bold">Import method</legend>
        <Choice
          id="method-auto"
          checked={auto}
          onChange={() => dispatch({ type: 'method', method: 'auto' })}
          title="Automatic import"
        >
          <span className="text-[15px] text-muted">
            {d.confident || template
              ? 'We recognised this layout and filled in the columns for you. You can still check everything before saving.'
              : 'We tried to recognise this layout. Check the result on the next step.'}
          </span>
          {template ? (
            <span className="text-sm font-semibold text-brand-text">
              Saved template “{template.name}” matches this file
            </span>
          ) : d.confident ? (
            <span className="text-sm font-semibold text-brand-text">
              Recognised with confidence
            </span>
          ) : (
            <span className="text-sm font-semibold text-saffron-text">{d.reasons[0]}</span>
          )}
          <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-sm text-muted">
            {d.headerFound && <li>Header found on row {d.headerRow + 1}</li>}
            <li>
              Date format: {dateHelp(state.options.dateFormat)}
              {d.dateAmbiguous ? ' (chosen from your currency; check the preview)' : ''}
            </li>
            <li>
              Amounts:{' '}
              {state.options.layout === 'split'
                ? 'debit and credit columns'
                : state.options.layout === 'typed'
                  ? 'amount with a type column'
                  : 'one signed column'}
              , decimal mark “{state.options.decimal}”
            </li>
            {state.options.currency && <li>Currency: {state.options.currency}</li>}
          </ul>
        </Choice>
        <Choice
          id="method-manual"
          checked={!auto}
          onChange={() => dispatch({ type: 'method', method: 'manual' })}
          title="Manual column mapping"
        >
          <span className="text-[15px] text-muted">
            See the file as it is and choose which column is the date, the amount and so on.
          </span>
        </Choice>
      </fieldset>
      <div className="flex flex-wrap justify-between gap-3">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'go', step: 1 })}
        >
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => dispatch({ type: 'go', step: 3 })}
        >
          Next: map columns
        </button>
      </div>
    </div>
  );
}
