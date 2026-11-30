"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Segmento = {
  segmento: string;
  ventas: number;
  ganancia: number;
};

type Props = {
  datos: Segmento[];
};

export default function GraficaSegmentos({ datos }: Props) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={datos}
          margin={{
            top: 10,
            right: 20,
            left: 20,
            bottom: 10,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="segmento" />

          <YAxis
            tickFormatter={(valor) =>
              `$${(valor / 1000).toFixed(0)}k`
            }
          />

          <Tooltip
            labelFormatter={() => ""}
            contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
            }}
            formatter={(valor) =>
                `$${Number(valor).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
                })}`
            }
            />

          <Bar
            dataKey="ventas"
            name="Ventas"
            fill="#111827"
            radius={[5, 5, 0, 0]}
          />

          <Bar
            dataKey="ganancia"
            name="Ganancia"
            fill="#10B981"
            radius={[5, 5, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}