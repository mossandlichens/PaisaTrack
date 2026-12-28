import { APP_VERSION_LABEL } from '../lib/version';

/** The running version, e.g. "Version v1.0.0 · 425ec32", for support and bug reports. */
export default function AppVersion({ className = '' }) {
  return (
    <p className={`text-xs ${className}`} data-testid="app-version">
      Version <span className="tabular-nums">{APP_VERSION_LABEL}</span>
    </p>
  );
}
