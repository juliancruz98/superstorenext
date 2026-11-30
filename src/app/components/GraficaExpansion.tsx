"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Dato = {
  anio: string;
  ventas: number;
};

type Props = {
  datos: Dato[];
};

export default function GraficaExpansion({ datos }: Props) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={datos}
          margin={{ top: 10, right: 30, left: 20, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="anio" />

          <YAxis
            tickFormatter={(valor) =>
              `$${(valor / 1000).toFixed(0)}k`
            }
          />

          <Tooltip
            labelFormatter={(anio) => `Año ${anio}`}
            formatter={(valor) => [
              `$${Number(valor).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
              "Ventas",
            ]}
          />

          <Line
            type="monotone"
            dataKey="ventas"
            name="Ventas"
            stroke="#111827"
            strokeWidth={3}
            dot={{ r: 5 }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}