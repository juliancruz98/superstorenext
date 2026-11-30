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

type DatoGrafica = {
  periodo: string;
  real: number | null;
  pronostico: number | null;
};

type Props = {
  datos: DatoGrafica[];
  tipo: "real" | "pronostico";
};

export default function GraficaPronostico({
  datos,
  tipo,
}: Props) {
  const esReal = tipo === "real";

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={datos}
          margin={{
            top: 10,
            right: 30,
            left: 20,
            bottom: 20,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis
            dataKey="periodo"
            angle={-35}
            textAnchor="end"
            height={60}
          />

          <YAxis
            tickFormatter={(valor) =>
              `$${(valor / 1000).toFixed(0)}k`
            }
          />

          <Tooltip
            formatter={(valor) => [
              `$${Number(valor).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
              esReal
                ? "Ventas reales"
                : "Ventas estimadas",
            ]}
          />

          <Line
            type="monotone"
            dataKey={esReal ? "real" : "pronostico"}
            name={
              esReal
                ? "Ventas reales"
                : "Pronóstico"
            }
            stroke="#111827"
            strokeWidth={3}
            strokeDasharray={
              esReal ? undefined : "6 6"
            }
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}