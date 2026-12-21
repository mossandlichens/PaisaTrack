import { act, render, screen } from '@testing-library/react';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from './theme-context';

let listeners = [];
let systemDark = false;
beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  listeners = [];
  systemDark = false;
  window.matchMedia = (query) => ({
    matches: systemDark,
    media: query,
    addEventListener: (_, fn) => listeners.push(fn),
    removeEventListener: (_, fn) => (listeners = listeners.filter((l) => l !== fn)),
  });
});

function Probe() {
  const { theme, resolved, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="resolved">{resolved}</span>
      <button onClick={() => setTheme('dark')}>dark</button>
      <button onClick={() => setTheme('light')}>light</button>
    </div>
  );
}
const renderProbe = () =>
  render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );

describe('ThemeProvider', () => {
  it('defaults to System and follows a light device', () => {
    renderProbe();
    expect(screen.getByTestId('theme')).toHaveTextContent('system');
    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('uses dark when the device prefers dark', () => {
    systemDark = true;
    renderProbe();
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('applies and stores the user choice', () => {
    renderProbe();
    act(() => screen.getByText('dark').click());
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(JSON.parse(localStorage.getItem('paisatrack.theme'))).toBe('dark');
  });

  it('restores a stored choice over the device setting', () => {
    systemDark = true;
    localStorage.setItem('paisatrack.theme', JSON.stringify('light'));
    renderProbe();
    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
  });

  it('switches when the device changes while on System', () => {
    renderProbe();
    act(() => listeners.forEach((fn) => fn({ matches: true })));
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
  });

  it('ignores an unknown stored value', () => {
    localStorage.setItem('paisatrack.theme', JSON.stringify('purple'));
    renderProbe();
    expect(screen.getByTestId('theme')).toHaveTextContent('system');
  });
});
