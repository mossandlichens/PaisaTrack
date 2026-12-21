/* global __APP_VERSION_LABEL__ */
/** The running version, stamped at build time, e.g. "v1.0.0 · 425ec32". */
export const APP_VERSION_LABEL =
  typeof __APP_VERSION_LABEL__ === 'string' ? __APP_VERSION_LABEL__ : 'v0.0.0 · dev';
