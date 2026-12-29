## Context

PaisaTrack has six native `select` elements (`ExpenseForm` ×2 today, `Expenses` ×2, `MonthSelect`, `CurrencySelect`) styled with the `.input` class. TaskFlow wraps `@base-ui/react/select` in `src/components/ui/select.tsx` (shadcn "base-nova" style) and uses it in forms through `Select`, `SelectTrigger`, `SelectValue`, `SelectContent` and `SelectItem` with an `items` list so the button can show the label of the chosen value.

## Goals / Non-Goals

- Goals: one dropdown that looks like TaskFlow's, uses PaisaTrack's tokens, is keyboard and screen reader friendly, and keeps all form behaviour.
- Non-goals: other controls (menus, toasts, dialogs, tooltips), a TypeScript migration, restyling the whole app.

## Decisions

- **Same primitives as TaskFlow.** `@base-ui/react` (Select), `lucide-react` (ChevronDown, Check) and `cn`. Base UI 1.10 lists React 17, 18 and 19 as peers, so no React upgrade is needed. Versions are pinned as TaskFlow pins them.
- **A JavaScript port of `select.tsx`** in `src/components/ui/select.jsx`: PaisaTrack is JavaScript, so the wrappers are copied without types. Only the parts that are used are copied (Root, Trigger, Value, Content, Item, Group, Label, Separator, scroll arrows).
- **Styling with PaisaTrack's tokens, not shadcn's.** The wrapper's class names are rewritten to `bg-surface`, `text-ink`, `border-line-control`, `focus-visible:ring-brand` and so on, so dark mode, brand colours and the high-contrast values already checked for WCAG carry over. A `variant="sidebar"` uses the sidebar tokens.
- **A small adapter `Dropdown`** takes `label`, `value`, `onChange`, `options` (`{ value, label, group? }`), `placeholder`, `name`, `invalid` and `describedBy`, and renders the wrapper parts. Screens use the adapter; no screen knows about Base UI. A hidden input from Base UI's `name` keeps form submission working.
- **Value to label.** The button shows the chosen item's label through the `items` prop (as in TaskFlow) so the label is right before the list has ever opened.
- **Labels.** The visible `<label>` is linked with `htmlFor` to the trigger's `id`, as TaskFlow's `SelectField` does, and clicking the label focuses the button.
- **Touch size.** The trigger is at least 44 px high (`min-h-11`) below the `sm` breakpoint and keeps the compact height above it; list items are at least 44 px high on touch.
- **Popup placement.** The popup is portalled and sized by the available height, with `alignItemWithTrigger` off so it opens below the button and does not cover its label.
- **Tests.** One helper `chooseOption(page, 'Category', 'Food')` for Playwright and `userEvent` helpers for unit tests replace `selectOption`. The tests for each screen keep the same scenarios.
- **Fallback.** The old `.input` select style stays in the CSS, in case a control must be native.

## Accessibility

Base UI provides the listbox roles, `aria-selected`, `aria-expanded`, roving focus, type-ahead and Escape handling; the wrapper adds a visible focus ring (3:1 on both themes), keeps the check mark as shape (not colour alone), and sets `aria-invalid` and `aria-describedby` from the field. Axe runs on every screen with an open and a closed dropdown in light and dark at 390 px. Reflow: the popup is as wide as the button and never wider than the viewport.

## Risks / Trade-offs

- A custom dropdown is more code than a native select and, on phones, loses the system picker many people like. Mitigation: keyboard and axe tests, a 44 px target, and the native fallback if testing on real devices shows a problem.
- Bundle size grows (Base UI Select and its dependencies). Mitigation: import only the Select, measure the production build before and after, and record the difference in the pull request.
- E2E selectors change in many tests. Mitigation: one helper, migrated in one task group.
- The CSP is strict; Base UI positions the popup with inline styles (`style` attributes). The current CSP must be checked for `style-src`; if it blocks them, either allow `style-src-attr 'unsafe-inline'` (a security cost to discuss) or position through CSS variables only. The first task checks this before anything else.

## Migration Plan

No data migration. Rolling back restores the native selects.

## Open Questions

- Should the theme and currency pickers become icon-button menus as in TaskFlow? (Not included yet.)
- Should phones keep the native picker?
