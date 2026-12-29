import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
} from 'recharts';
import { useCategoryColor, useTheme } from '../context/theme-context';
import { formatK, formatMonth, formatMonthShort } from '../lib/format';
import { THEME } from '../lib/tokens';
import { Swatch } from './ui';
import { useMoney } from '../context/settings-context';

/** Donut of spending by category. Thin white gaps keep every slice 3:1 against its neighbours. */
export function CategoryDonut({ data, total, monthKey }) {
  const { money } = useMoney();
  const t = THEME[useTheme().resolved];
  const categoryColor = useCategoryColor();
  const description = data
    .map((d) => `${d.name} ${money(d.spent)} (${(d.share * 100).toFixed(1)}%)`)
    .join(', ');
  return (
    <div className="flex flex-wrap items-center gap-7">
      <figure
        className="relative m-0 h-[180px] w-[180px]"
        role="img"
        aria-label={`Spending by category: ${description}`}
      >
        <div aria-hidden="true" className="h-full w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="spent"
                nameKey="name"
                innerRadius={58}
                outerRadius={84}
                startAngle={90}
                endAngle={-270}
                stroke={t.surface}
                strokeWidth={2}
                isAnimationActive={false}
                rootTabIndex={-1}
              >
                {data.map((d) => (
                  <Cell key={d.id} fill={categoryColor(d.color).fill} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <figcaption
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center"
        >
          <span className="font-display text-lg font-bold">{money(total)}</span>
          <span className="text-[11px] text-muted">{formatMonth(monthKey).split(' ')[0]}</span>
        </figcaption>
      </figure>
      <ul className="flex min-w-[200px] flex-1 flex-col gap-2.5 text-sm">
        {data.map((d) => (
          <li key={d.id} className="flex items-center gap-2.5">
            <Swatch color={d.color} />
            <span className="flex-1">{d.name}</span>
            <span className="font-semibold">{money(d.spent)}</span>
            <span className="w-12 text-right text-muted">{(d.share * 100).toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Monthly totals; the selected month is darker and its label bold. */
export function MonthlyBars({ data, monthKey }) {
  const { money } = useMoney();
  const t = THEME[useTheme().resolved];
  const description = data.map((d) => `${formatMonth(d.key)} ${money(d.total)}`).join(', ');
  const chart = data.map((d) => ({
    ...d,
    label: formatMonthShort(d.key),
    value: formatK(d.total),
  }));
  return (
    <figure className="m-0 h-[240px]" role="img" aria-label={`Monthly spending: ${description}`}>
      <div aria-hidden="true" className="h-full w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart} margin={{ top: 24, right: 8, left: 8, bottom: 0 }}>
            <XAxis
              dataKey="label"
              axisLine={{ stroke: t.line }}
              tickLine={false}
              tick={({ x, y, payload, index }) => (
                <text
                  x={x}
                  y={y + 14}
                  textAnchor="middle"
                  fontSize={13}
                  fill={chart[index]?.key === monthKey ? t.ink : t.muted}
                  fontWeight={chart[index]?.key === monthKey ? 700 : 400}
                >
                  {payload.value}
                </text>
              )}
            />
            <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={44} isAnimationActive={false}>
              {chart.map((d) => (
                <Cell key={d.key} fill={d.key === monthKey ? t.brand : t.bar} />
              ))}
              <LabelList dataKey="value" position="top" fontSize={12} fill={t.muted} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
