// Saved column mappings. A template holds the mapping and formats, never any transaction data.
import { fingerprint } from './detect';

export function makeTemplate({ name, header, mapping, options, accountId }) {
  return {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim(),
    fingerprint: fingerprint(header),
    mapping,
    options: {
      layout: options.layout,
      dateFormat: options.dateFormat,
      decimal: options.decimal,
      flip: Boolean(options.flip),
    },
    accountId: accountId || '',
  };
}

/** The saved template for a header row, as long as every column it maps still exists. */
export function findTemplate(templates, header) {
  const fp = fingerprint(header);
  const width = header.length;
  return templates.find(
    (t) =>
      t.fingerprint === fp &&
      Object.values(t.mapping).every((c) => Number.isInteger(c) && c < width),
  );
}
