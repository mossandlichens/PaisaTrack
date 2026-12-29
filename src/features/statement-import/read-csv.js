// Reads delimited text into a table of strings. No bank knowledge: it only handles the file format.

const DELIMITERS = [',', ';', '\t', '|'];

/** Picks the delimiter that gives the most consistent column count over the first lines. */
export function sniffDelimiter(text) {
  const lines = text
    .split(/\r\n|\n|\r/)
    .filter((l) => l.trim() !== '')
    .slice(0, 30);
  let best = ',';
  let bestScore = -1;
  for (const d of DELIMITERS) {
    const counts = lines.map((l) => splitLine(l, d).length);
    const common = counts.sort((a, b) => a - b)[Math.floor(counts.length / 2)] ?? 1;
    if (common < 2) continue;
    const consistent = counts.filter((c) => c === common).length;
    const score = consistent * 1000 + common;
    if (score > bestScore) {
      best = d;
      bestScore = score;
    }
  }
  return best;
}

function splitLine(line, delimiter) {
  const cells = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      cells.push(cell);
      cell = '';
    } else cell += ch;
  }
  cells.push(cell);
  return cells;
}

/** RFC 4180 parser with a byte order mark, any common delimiter and quoted line breaks. */
export function readCsv(input) {
  const text = String(input).replace(/^\uFEFF/, '');
  const delimiter = sniffDelimiter(text);
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const endRow = () => {
    row.push(field);
    rows.push(row);
    row = [];
    field = '';
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      endRow();
    } else field += ch;
  }
  if (field !== '' || row.length) endRow();
  return { rows: rows.filter((r) => r.some((c) => c.trim() !== '')), delimiter };
}
