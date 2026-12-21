export class ExpenseFormPage {
  constructor(page) {
    this.page = page;
  }
  async open() {
    await this.page.goto('/expenses/new');
  }
  async fill({ amount, category, date, payment, note }) {
    if (amount !== undefined)
      await this.page.getByLabel('Amount', { exact: true }).fill(String(amount));
    if (category) await this.page.getByRole('button', { name: category, exact: true }).click();
    if (date) await this.page.getByLabel('Date').fill(date);
    if (payment) await this.page.getByLabel('Payment').selectOption(payment);
    if (note !== undefined) await this.page.getByLabel('Note').fill(note);
  }
  async save() {
    await this.page.getByRole('button', { name: /^Save (expense|changes)$/ }).click();
  }
  async add(values) {
    await this.open();
    await this.fill(values);
    await this.save();
  }
}

export class ExpensesPage {
  constructor(page) {
    this.page = page;
  }
  async open() {
    await this.page.goto('/expenses');
  }
  row(note) {
    return this.page.getByRole('row', { name: new RegExp(note) });
  }
  rows() {
    return this.page.getByRole('table').getByRole('row');
  }
}
