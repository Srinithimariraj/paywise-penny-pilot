import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Utensils,
  ShoppingBasket,
  Car,
  Zap,
  ShoppingBag,
  Clapperboard,
  HeartPulse,
  Ellipsis,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  ChartNoAxesColumnIncreasing,
  Wallet,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { AppShell } from "@/components/paywise/AppShell";
import { MonthlyBudgets } from "@/components/paywise/MonthlyBudgets";
import { Button } from "@/components/ui/button";
import {
  categories,
  sampleTransactions,
  type Category,
  type InsightTransaction,
} from "@/lib/insights-data";
import { calculateInsights, insightMoney, keyForMonth } from "@/lib/insights";

const icons = [Utensils, ShoppingBasket, Car, Zap, ShoppingBag, Clapperboard, HeartPulse, Ellipsis];
const colors = [
  "var(--insight-food)",
  "var(--insight-grocery)",
  "var(--insight-transport)",
  "var(--insight-bills)",
  "var(--insight-shopping)",
  "var(--insight-entertainment)",
  "var(--insight-health)",
  "var(--insight-other)",
];
const swatches = [
  "bg-insight-food",
  "bg-insight-grocery",
  "bg-insight-transport",
  "bg-insight-bills",
  "bg-insight-shopping",
  "bg-insight-entertainment",
  "bg-insight-health",
  "bg-insight-other",
];

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Monthly Spending Insights — PAYWISE AI" },
      {
        name: "description",
        content:
          "Explore monthly sample spending, category budgets, top merchants and payment insights.",
      },
      { property: "og:title", content: "Monthly Spending Insights — PAYWISE AI" },
      {
        property: "og:description",
        content:
          "Explore monthly sample spending, category budgets, top merchants and payment insights.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InsightsPage,
});

function TransactionDetails({ rows }: { rows: InsightTransaction[] }) {
  return (
    <ul className="divide-y divide-border">
      {rows.map((row) => (
        <li key={row.id} className="flex items-center justify-between gap-3 py-3 text-sm">
          <div className="min-w-0">
            <p className="truncate font-medium">{row.merchant}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(row.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                timeZone: "Asia/Kolkata",
              })}
            </p>
          </div>
          <span className="shrink-0 font-semibold">{insightMoney(row.amount)}</span>
        </li>
      ))}
    </ul>
  );
}

function InsightsPage() {
  const [month, setMonth] = useState({ year: 2026, month: 10 });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Category | null>(null);
  const [expanded, setExpanded] = useState<Category | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const key = keyForMonth(month.year, month.month);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 180);
    return () => clearTimeout(timer);
  }, [key]);
  const data = useMemo(
    () => calculateInsights(sampleTransactions, month.year, month.month),
    [month],
  );
  const monthLabel = new Date(Date.UTC(month.year, month.month, 1)).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  function changeMonth(delta: number) {
    const date = new Date(Date.UTC(month.year, month.month + delta, 1));
    setLoading(true);
    setSelected(null);
    setExpanded(null);
    setDetail(null);
    setMonth({ year: date.getUTCFullYear(), month: date.getUTCMonth() });
  }
  function selectCategory(category: Category) {
    setSelected(selected === category ? null : category);
  }
  const biggest = data.biggest;
  const priorBiggest = biggest ? data.priorCategory(biggest.category) : 0;
  const categoryChange =
    biggest && priorBiggest ? ((biggest.amount - priorBiggest) / priorBiggest) * 100 : null;
  const insights = [
    {
      id: "change",
      Icon: TrendingUp,
      headline:
        categoryChange === null
          ? "A fresh spending baseline"
          : `${Math.abs(categoryChange).toFixed(0)}% ${categoryChange > 0 ? "more" : "less"} on ${biggest?.category.toLowerCase()}`,
      text:
        categoryChange === null
          ? "This month gives you a starting point for future comparisons."
          : `Compared with ${insightMoney(priorBiggest)} last month.`,
      rows: biggest?.transactions ?? [],
    },
    {
      id: "biggest",
      Icon: ChartNoAxesColumnIncreasing,
      headline: `${biggest?.category ?? "Spending"} leads your spending`,
      text: `${biggest?.percent.toFixed(0) ?? 0}% of outgoing payments, totaling ${insightMoney(biggest?.amount ?? 0)}.`,
      rows: biggest?.transactions ?? [],
    },
    {
      id: "new",
      Icon: ShieldCheck,
      headline: data.newPayees.length
        ? `${insightMoney(data.newPayeeTotal)} to new payees`
        : "You paid familiar merchants",
      text: data.newPayees.length
        ? "These merchants have no earlier payment in the sample history."
        : "Every merchant this month appears in your earlier sample history.",
      rows: data.newPayees,
    },
  ];
  const donut = data.breakdown.filter((row) => row.amount > 0);
  const chosen = data.breakdown.find((row) => row.category === selected);
  const highestDay = [...data.weekdays].sort((a, b) => b.amount - a.amount)[0];
  return (
    <AppShell>
      <div className="insights-page">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-navy">Insights</h1>
            <p className="mt-1 text-sm text-muted-foreground">Where your money goes</p>
          </div>
          <div className="flex h-12 items-center rounded-xl border border-border bg-card">
            <Button
              variant="ghost"
              size="icon"
              className="h-12 w-12"
              aria-label="Previous month"
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft />
            </Button>
            <span className="w-36 text-center text-sm font-semibold" aria-live="polite">
              {monthLabel}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-12 w-12"
              aria-label="Next month"
              onClick={() => changeMonth(1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </header>
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold text-accent-foreground">
          <Sparkles className="h-3 w-3" /> SAMPLE DATA · Not your account activity
        </p>
        {loading ? (
          <div
            role="status"
            aria-label="Loading insights"
            className="mt-5 space-y-5 motion-safe:animate-pulse"
          >
            <div className="h-44 rounded-2xl bg-muted" />
            <div className="h-80 rounded-2xl bg-muted" />
            <div className="h-64 rounded-2xl bg-muted" />
          </div>
        ) : (
          <div key={key} className="insights-month mt-5 space-y-7">
            <section aria-label="Monthly summary" className="insights-panel p-5 sm:p-6">
              <p className="text-sm text-muted-foreground">Total spent this month</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p className="text-4xl font-bold text-navy">{insightMoney(data.spent)}</p>
                {data.change !== null ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${data.change <= 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}
                  >
                    {data.change <= 0 ? (
                      <ArrowDown className="h-3 w-3" />
                    ) : (
                      <ArrowUp className="h-3 w-3" />
                    )}
                    {Math.abs(data.change).toFixed(0)}% vs last month
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">No previous-month spending</span>
                )}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4">
                <div>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <ArrowDownLeft className="h-4 w-4 text-success" />
                    Money received
                  </p>
                  <p className="mt-1 text-xl font-semibold">{insightMoney(data.received)}</p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <ArrowUpRight className="h-4 w-4" />
                    Net received − spent
                  </p>
                  <p
                    className={`mt-1 text-xl font-semibold ${data.net < 0 ? "text-destructive" : "text-success"}`}
                  >
                    {insightMoney(data.net)}
                  </p>
                </div>
              </div>
            </section>
            <MonthlyBudgets monthKey={key} monthLabel={monthLabel} breakdown={data.breakdown} />
            {data.current.length === 0 ? (
              <section className="py-16 text-center">
                <Wallet className="mx-auto h-10 w-10 text-primary" />
                <h2 className="mt-4 text-lg font-semibold">No transactions this month</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Sample activity is available for September–November 2026.
                </p>
                <Button
                  variant="outline"
                  className="mt-5 min-h-11"
                  onClick={() => {
                    setLoading(true);
                    setMonth({ year: 2026, month: 10 });
                  }}
                >
                  Return to November 2026
                </Button>
              </section>
            ) : (
              <>
                <section aria-labelledby="breakdown-title">
                  <h2 id="breakdown-title" className="text-lg font-bold text-navy">
                    Spending breakdown
                  </h2>
                  <div className="insights-panel mt-3 p-4 sm:p-5">
                    <div
                      className="relative mx-auto h-64 max-w-80"
                      role="img"
                      aria-label={`Monthly spending donut chart. ${data.breakdown.map((row) => `${row.category}: ${insightMoney(row.amount)}`).join(". ")}`}
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={donut}
                            dataKey="amount"
                            nameKey="category"
                            cx="50%"
                            cy="50%"
                            innerRadius={78}
                            outerRadius={106}
                            paddingAngle={3}
                            stroke="var(--card)"
                            isAnimationActive={false}
                            onClick={(row) => selectCategory(row.category)}
                          >
                            {donut.map((row) => (
                              <Cell
                                key={row.category}
                                fill={colors[categories.indexOf(row.category)]}
                                opacity={selected && selected !== row.category ? 0.25 : 1}
                                className="cursor-pointer"
                              />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="max-w-36 text-center text-xs text-muted-foreground">
                          {chosen?.category ?? "Total spent"}
                        </span>
                        <span className="mt-1 text-xl font-bold">
                          {insightMoney(chosen?.amount ?? data.spent)}
                        </span>
                        {chosen && (
                          <span className="mt-1 text-xs text-muted-foreground">
                            {chosen.percent.toFixed(1)}% of total
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {data.breakdown.map((row, index) => (
                        <Button
                          key={row.category}
                          variant="ghost"
                          aria-pressed={selected === row.category}
                          onClick={() => selectCategory(row.category)}
                          className={`h-auto min-h-11 justify-start whitespace-normal px-2 text-left text-xs ${selected === row.category ? "bg-accent text-primary" : "text-muted-foreground"}`}
                        >
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${swatches[index]}`}
                          />
                          {row.category}
                        </Button>
                      ))}
                    </div>
                  </div>
                </section>
                <section aria-labelledby="category-title">
                  <h2 id="category-title" className="text-lg font-bold text-navy">
                    By category
                  </h2>
                  <div className="mt-3 divide-y divide-border">
                    {data.breakdown.map((row, index) => {
                      const Icon = icons[index] ?? Ellipsis;
                      return (
                        <div key={row.category}>
                          <Button
                            variant="ghost"
                            aria-expanded={expanded === row.category}
                            onClick={() => {
                              setExpanded(expanded === row.category ? null : row.category);
                              setSelected(row.category);
                            }}
                            className="h-auto w-full justify-start gap-3 whitespace-normal rounded-none px-0 py-4 text-left"
                          >
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                              <Icon className="h-5 w-5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                                <span className="font-semibold">{row.category}</span>
                                <span className="text-right font-semibold">
                                  {insightMoney(row.amount)}
                                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                                    {row.percent.toFixed(0)}%
                                  </span>
                                </span>
                              </span>
                              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-muted">
                                <svg className="h-1.5! w-full!" width="100%" height="6" aria-hidden="true">
                                  <rect
                                    width={`${row.percent}%`}
                                    height="6"
                                    rx="3"
                                    fill={colors[index]}
                                  />
                                </svg>
                              </span>
                            </span>
                            <ChevronDown
                              className={expanded === row.category ? "rotate-180" : ""}
                            />
                          </Button>
                          {expanded === row.category && (
                            <div className="pb-3 pl-14">
                              {row.transactions.length ? (
                                <TransactionDetails rows={row.transactions} />
                              ) : (
                                <p className="py-3 text-sm text-muted-foreground">
                                  No payments in this category.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
                <section aria-labelledby="merchants-title">
                  <h2 id="merchants-title" className="text-lg font-bold text-navy">
                    Top merchants
                  </h2>
                  <div className="-mx-1 mt-3 flex gap-3 overflow-x-auto px-1 pb-4">
                    {data.merchants.map((merchant) => (
                      <div key={merchant.merchant} className="insights-panel w-40 shrink-0 p-4">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-sm font-bold text-accent-foreground">
                          {merchant.merchant.slice(0, 2).toUpperCase()}
                        </span>
                        <h3 className="mt-3 truncate text-sm font-semibold">{merchant.merchant}</h3>
                        <p className="mt-1 text-lg font-bold">{insightMoney(merchant.amount)}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {merchant.count} {merchant.count === 1 ? "payment" : "payments"}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
                <section aria-labelledby="ai-title">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <h2 id="ai-title" className="text-lg font-bold text-navy">
                      AI Insights
                    </h2>
                    <span className="ml-auto text-[10px] font-medium text-muted-foreground">
                      RULE-BASED
                    </span>
                  </div>
                  <div className="mt-3 space-y-3">
                    {insights.map((insight) => (
                      <article key={insight.id} className="insights-panel p-4">
                        <div className="flex gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                            <insight.Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-semibold">{insight.headline}</h3>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                              {insight.text}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="link"
                          className="mt-1 min-h-11 px-0 text-xs text-primary"
                          aria-expanded={detail === insight.id}
                          aria-label={`View details: ${insight.headline}`}
                          onClick={() => setDetail(detail === insight.id ? null : insight.id)}
                        >
                          {detail === insight.id ? "Hide details" : "View details"}
                          <ChevronRight />
                        </Button>
                        {detail === insight.id && (
                          <div className="border-t border-border">
                            {insight.rows.length ? (
                              <TransactionDetails rows={insight.rows} />
                            ) : (
                              <p className="py-3 text-sm text-muted-foreground">
                                No new payees this month.
                              </p>
                            )}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
                <section aria-labelledby="weekly-title">
                  <h2 id="weekly-title" className="text-lg font-bold text-navy">
                    Weekly spending
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Total by weekday in {monthLabel}
                  </p>
                  <div className="insights-panel mt-3 p-4">
                    <div
                      className="h-52"
                      role="img"
                      aria-label={data.weekdays
                        .map((day) => `${day.day}: ${insightMoney(day.amount)}`)
                        .join(". ")}
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={data.weekdays}
                          margin={{ top: 8, right: 0, left: -12, bottom: 0 }}
                        >
                          <XAxis
                            dataKey="day"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                            tickFormatter={(value) =>
                              value >= 1000 ? `${value / 1000}k` : String(value)
                            }
                            width={42}
                          />
                          <Tooltip
                            cursor={{ fill: "var(--accent)" }}
                            content={({ active, payload, label }) =>
                              active && payload?.length ? (
                                <div className="rounded-lg border border-border bg-card p-3 text-xs shadow-card">
                                  <p>{label}</p>
                                  <p className="mt-1 font-semibold">
                                    {insightMoney(Number(payload[0]?.value ?? 0))}
                                  </p>
                                </div>
                              ) : null
                            }
                          />
                          <Bar
                            dataKey="amount"
                            radius={[5, 5, 0, 0]}
                            maxBarSize={32}
                            isAnimationActive={false}
                          >
                            {data.weekdays.map((day) => (
                              <Cell
                                key={day.day}
                                fill={
                                  day.day === highestDay?.day
                                    ? "var(--primary)"
                                    : "var(--insight-entertainment)"
                                }
                                opacity={day.day === highestDay?.day ? 1 : 0.5}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <p className="mt-3 text-center text-xs text-muted-foreground">
                      <span className="font-semibold text-primary">{highestDay?.day}</span> has your
                      highest spending · {insightMoney(highestDay?.amount ?? 0)}
                    </p>
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
