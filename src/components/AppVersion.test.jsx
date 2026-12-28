import { render, screen } from '@testing-library/react';
import AppVersion from './AppVersion';
import { APP_VERSION_LABEL } from '../lib/version';
import pkg from '../../package.json';

it('shows the package version', () => {
  render(<AppVersion />);
  expect(APP_VERSION_LABEL).toMatch(new RegExp(`^v${pkg.version.replace(/\./g, '\\.')} · `));
  expect(screen.getByTestId('app-version')).toHaveTextContent(`Version ${APP_VERSION_LABEL}`);
});
