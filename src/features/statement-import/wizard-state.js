// The state of the import wizard. One reducer, one `kind` for the file instead of several flags.
import { detectStatement } from './detect';
import { findTemplate } from './templates';
import { normaliseRows } from './normalise';
import { buildPreviewRows, editRow } from './preview-rules';

export const STEPS = [
  'Upload file',
  'Choose method',
  'Map columns',
  'Validate and preview',
  'Confirm import',
  'Import summary',
];

export const initialState = {
  step: 1,
  file: { kind: 'idle' }, // idle | reading | failed (message) | ready (name, rows)
  detection: null,
  template: null,
  method: 'auto',
  mapping: {},
  options: {
    layout: 'signed',
    dateFormat: 'DMY',
    decimal: '.',
    flip: false,
    firstRow: 0,
    currency: '',
  },
  accountId: '',
  rows: [],
  picked: [],
  filter: 'all',
  page: 0,
  saveTemplate: false,
  templateName: '',
  result: null,
};

/** The layout follows from which columns are mapped. */
export function layoutFor(mapping) {
  if (mapping.debit !== undefined && mapping.credit !== undefined) return 'split';
  if (mapping.amount !== undefined && mapping.type !== undefined) return 'typed';
  return 'signed';
}

export function mappingProblem(mapping) {
  if (mapping.date === undefined) return 'Choose the date column';
  if (mapping.description === undefined) return 'Choose the description column';
  const money =
    mapping.amount !== undefined || (mapping.debit !== undefined && mapping.credit !== undefined);
  if (!money) return 'Choose the amount column, or both the debit and credit columns';
  return undefined;
}

export function reduce(state, action) {
  switch (action.type) {
    case 'reading':
      return { ...initialState, file: { kind: 'reading', name: action.name } };
    case 'failed':
      return { ...initialState, file: { kind: 'failed', message: action.message } };
    case 'loaded': {
      const { name, table, currency, templates } = action;
      const detection = detectStatement(table, { currency });
      const template = findTemplate(templates, detection.header);
      const mapping = template ? template.mapping : detection.mapping;
      const base = template
        ? { ...template.options }
        : {
            layout: detection.layout,
            dateFormat: detection.dateFormat,
            decimal: detection.decimal,
            flip: false,
          };
      return {
        ...initialState,
        step: 1,
        file: { kind: 'ready', name, table },
        detection,
        template: template ?? null,
        method: template || detection.confident ? 'auto' : 'manual',
        mapping,
        options: { ...base, firstRow: detection.firstRow, currency: detection.currency ?? '' },
        accountId: template?.accountId ?? '',
        templateName: '',
      };
    }
    case 'go':
      return { ...state, step: action.step };
    case 'method':
      return { ...state, method: action.method };
    case 'setMap': {
      const mapping = { ...state.mapping };
      for (const key of Object.keys(mapping)) if (mapping[key] === action.col) delete mapping[key];
      if (action.field) {
        delete mapping[action.field];
        mapping[action.field] = action.col;
      }
      return { ...state, mapping, options: { ...state.options, layout: layoutFor(mapping) } };
    }
    case 'options':
      return { ...state, options: { ...state.options, ...action.changes } };
    case 'account':
      return { ...state, accountId: action.id };
    case 'template':
      return { ...state, ...action.changes };
    case 'rows': {
      const rows = buildPreviewRows(
        normaliseRows(state.file.table, state.mapping, state.options),
        action.context,
      );
      return { ...state, rows, picked: [], filter: 'all', page: 0, step: 4 };
    }
    case 'editRow':
      return {
        ...state,
        rows: state.rows.map((r) =>
          r.id === action.id ? editRow(r, action.changes, { main: action.main }) : r,
        ),
      };
    case 'setRows':
      return { ...state, rows: action.rows };
    case 'toggleSelected':
      return {
        ...state,
        rows: state.rows.map((r) => (r.id === action.id ? { ...r, selected: !r.selected } : r)),
      };
    case 'pick':
      return {
        ...state,
        picked: state.picked.includes(action.id)
          ? state.picked.filter((x) => x !== action.id)
          : [...state.picked, action.id],
      };
    case 'pickMany':
      return { ...state, picked: action.ids };
    case 'filter':
      return { ...state, filter: action.filter, page: 0 };
    case 'page':
      return { ...state, page: action.page };
    case 'done':
      return { ...state, step: 6, result: action.result };
    case 'reset':
      return initialState;
    default:
      return state;
  }
}
