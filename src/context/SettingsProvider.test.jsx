import { act, render, screen } from '@testing-library/react';
import { SettingsProvider } from './SettingsProvider';
import { useMoney, useSettings } from './settings-context';

function Probe() {
  const { currency, setCurrency, isDetected } = useSettings();
  const { money } = useMoney();
  return (
    <div>
      <p data-testid="c">{currency}</p>
      <p data-testid="d">{String(isDetected)}</p>
      <p data-testid="m">{money(1200)}</p>
      <button onClick={() => setCurrency('EUR')}>euro</button>
      <button onClick={() => setCurrency('NOPE')}>bad</button>
    </div>
  );
}

const mount = (detected = () => 'USD') =>
  render(
    <SettingsProvider detected={detected}>
      <Probe />
    </SettingsProvider>,
  );

beforeEach(() => localStorage.clear());

it('uses the detected currency when nothing was chosen', () => {
  mount();
  expect(screen.getByTestId('c')).toHaveTextContent('USD');
  expect(screen.getByTestId('d')).toHaveTextContent('true');
  expect(screen.getByTestId('m')).toHaveTextContent('$1,200.00');
  expect(localStorage.getItem('paisatrack.settings')).toBe('{}');
});

it('keeps a manual choice over the detected one, across a reload', () => {
  const first = mount();
  act(() => screen.getByText('euro').click());
  expect(screen.getByTestId('c')).toHaveTextContent('EUR');
  first.unmount();
  mount();
  expect(screen.getByTestId('c')).toHaveTextContent('EUR');
  expect(screen.getByTestId('d')).toHaveTextContent('false');
});

it('ignores a currency it does not support', () => {
  mount();
  act(() => screen.getByText('bad').click());
  expect(screen.getByTestId('c')).toHaveTextContent('USD');
});

it('ignores a stored currency it does not support', () => {
  localStorage.setItem('paisatrack.settings', JSON.stringify({ currency: 'XXX' }));
  mount(() => 'GBP');
  expect(screen.getByTestId('c')).toHaveTextContent('GBP');
});

it('says so once when a non-rupee currency was detected, and not for rupees', () => {
  function Notice() {
    const { showCurrencyNotice, dismissNotice } = useSettings();
    return <button onClick={dismissNotice}>{showCurrencyNotice ? 'notice' : 'quiet'}</button>;
  }
  const view = render(
    <SettingsProvider detected={() => 'USD'}>
      <Notice />
    </SettingsProvider>,
  );
  expect(screen.getByRole('button')).toHaveTextContent('notice');
  act(() => screen.getByRole('button').click());
  expect(screen.getByRole('button')).toHaveTextContent('quiet');
  view.unmount();
  render(
    <SettingsProvider detected={() => 'INR'}>
      <Notice />
    </SettingsProvider>,
  );
  expect(screen.getByRole('button')).toHaveTextContent('quiet');
});
