// Works out what a file is from its content, and checks the size limits.

export const MAX_BYTES = 10 * 1024 * 1024;
export const MAX_ROWS = 20000;

const startsWith = (bytes, sig) => sig.every((b, i) => bytes[i] === b);

/** 'pdf' | 'xlsx' | 'xls' | 'csv' | 'unsupported', from magic bytes first and the text after. */
export function sniffType(bytes) {
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) return 'pdf';
  if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0])) return 'xls';
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) return 'xlsx';
  const head = bytes.slice(0, 2000);
  let controls = 0;
  for (const b of head) if (b === 0 || b < 9 || (b > 13 && b < 32)) controls++;
  if (head.length > 0 && controls / head.length > 0.02) return 'unsupported';
  return 'csv';
}

export const TYPE_NAMES = 'CSV, Excel (XLSX or XLS) and PDF';

/** A message for a file that cannot be used, or undefined when it is fine to read. */
export function checkFile({ size, type }) {
  if (size > MAX_BYTES) return 'Files up to 10 MB are supported.';
  if (type === 'unsupported')
    return `This file type is not supported. Choose a ${TYPE_NAMES} file.`;
  return undefined;
}

export function checkRows(count) {
  return count > MAX_ROWS
    ? `Files with up to ${MAX_ROWS.toLocaleString('en-US')} rows are supported.`
    : undefined;
}
