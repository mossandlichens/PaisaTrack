import { useEffect, useReducer, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/data-context';
import { useSettings } from '../../context/settings-context';
import { PageHeader } from '../../components/ui';
import { STEPS, initialState, reduce } from './wizard-state';
import UploadStep from './UploadStep';
import MethodStep from './MethodStep';
import MapStep from './MapStep';
import PreviewStep from './PreviewStep';
import { ConfirmStep, SummaryStep } from './ConfirmSteps';

export default function ImportWizard() {
  const data = useData();
  const { currency: main } = useSettings();
  const [state, dispatch] = useReducer(reduce, initialState);
  const heading = useRef(null);

  // Keyboard focus moves to the heading of each new step.
  useEffect(() => {
    heading.current?.focus();
  }, [state.step]);

  const stepName = STEPS[state.step - 1];
  const account = data.accounts.find((a) => a.id === state.accountId);
  const rowContext = {
    categories: data.categories,
    rules: data.rules,
    expenses: data.expenses,
    accountId: state.accountId,
    main,
    accountCurrency: account?.currency,
  };
  const props = { state, dispatch, data, main, rowContext };
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Import statement"
        subtitle={`Step ${state.step} of ${STEPS.length}: ${stepName}`}
      >
        <Link to="/imports" className="btn btn-secondary">
          Import history
        </Link>
      </PageHeader>
      <nav aria-label="Import steps">
        <ol className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
          {STEPS.map((name, i) => {
            const n = i + 1;
            const done = n < state.step;
            const current = n === state.step;
            return (
              <li
                key={name}
                aria-current={current ? 'step' : undefined}
                className={`flex items-center gap-2 text-sm ${current ? 'font-bold' : ''}`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full border-2 text-[13px] font-bold ${
                    done || current
                      ? 'border-brand bg-brand text-white'
                      : 'border-line-strong bg-surface'
                  }`}
                >
                  {done ? '✓' : n}
                </span>
                <span>{name}</span>
                {done && <span className="sr-only"> (done)</span>}
              </li>
            );
          })}
        </ol>
      </nav>
      <h2 ref={heading} tabIndex={-1} className="font-display text-2xl font-bold outline-none">
        {stepName}
      </h2>
      {state.step === 1 && <UploadStep {...props} />}
      {state.step === 2 && <MethodStep {...props} />}
      {state.step === 3 && <MapStep {...props} />}
      {state.step === 4 && <PreviewStep {...props} />}
      {state.step === 5 && <ConfirmStep {...props} />}
      {state.step === 6 && <SummaryStep {...props} />}
    </div>
  );
}
