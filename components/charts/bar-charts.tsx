"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { bdt, count } from "@/app/lib/format"

const axis = { fill: "var(--color-muted-foreground)", fontSize: 12 }

function TooltipBox({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 text-sm shadow-lg shadow-espresso/10">
      <p className="font-semibold">{title}</p>
      {lines.map((line) => (
        <p key={line} className="text-muted-foreground">
          {line}
        </p>
      ))}
    </div>
  )
}

// Compact axis labels: 45000 -> 45k
const short = (n: number) =>
  n >= 1000 ? `${Math.round(n / 1000)}k` : String(n)

export function MonthlyBarChart({
  data,
  unit = "money",
  noun,
}: {
  data: { label: string; month: string; value: number; events?: number }[]
  unit?: "money" | "count"
  noun?: [one: string, many: string]
}) {
  const format = (n: number) =>
    unit === "money"
      ? bdt(n)
      : noun
        ? `${count(n)} ${n === 1 ? noun[0] : noun[1]}`
        : count(n)
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 4, bottom: 0, left: -8 }}
        >
          <CartesianGrid vertical={false} stroke="var(--color-border)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={axis}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={axis}
            width={44}
            allowDecimals={false}
            tickFormatter={unit === "money" ? short : undefined}
          />
          <Tooltip
            cursor={{ fill: "var(--color-muted)", stroke: "none" }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload
              if (!active || !point) return null
              const [y, m] = point.month.split("-").map(Number)
              const title = new Date(Date.UTC(y, m - 1, 1)).toLocaleString(
                "en-US",
                {
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                }
              )
              return (
                <TooltipBox
                  title={title}
                  lines={[
                    format(point.value),
                    ...(point.events !== undefined
                      ? [
                          `${point.events} ${point.events === 1 ? "event" : "events"}`,
                        ]
                      : []),
                  ]}
                />
              )
            }}
          />
          <Bar
            dataKey="value"
            fill="var(--color-terracotta)"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function CategoryBarChart({
  data,
  labelWidth = 92,
}: {
  data: { label: string; value: number }[]
  labelWidth?: number
}) {
  return (
    <div>
      <ResponsiveContainer width="100%" height={Math.max(data.length * 40, 80)}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 32, bottom: 0, left: 0 }}
          barCategoryGap={8}
        >
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ ...axis, fill: "var(--color-foreground)" }}
            width={labelWidth}
          />
          <Tooltip
            cursor={{ fill: "var(--color-muted)", stroke: "none" }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload
              if (!active || !point) return null
              return (
                <TooltipBox
                  title={point.label}
                  lines={[
                    `${point.value} ${point.value === 1 ? "booking" : "bookings"}`,
                  ]}
                />
              )
            }}
          />
          <Bar
            dataKey="value"
            fill="var(--color-terracotta)"
            radius={[0, 4, 4, 0]}
            maxBarSize={22}
          >
            <LabelList
              dataKey="value"
              position="right"
              fill="var(--color-foreground)"
              fontSize={12}
              fontWeight={700}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
