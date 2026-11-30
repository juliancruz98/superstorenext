"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Producto = {
  producto: string;
  ganancia: number;
  descuentoPromedio: number;
};

type Props = {
  datos: Producto[];
};

export default function GraficaProductos({ datos }: Props) {
  return (
    <div className="h-96 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart
          margin={{
            top: 20,
            right: 30,
            bottom: 20,
            left: 30,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis
            type="number"
            dataKey="descuentoPromedio"
            name="Descuento promedio"
            unit="%"
            domain={[0, 100]}
          />

          <YAxis
            type="number"
            dataKey="ganancia"
            name="Ganancia"
            tickFormatter={(valor) =>
              `$${(valor / 1000).toFixed(0)}k`
            }
          />

          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) {
                return null;
              }

              const producto = payload[0].payload as Producto;

              return (
                <div className="max-w-72 rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
                  <p className="mb-2 font-semibold text-gray-900">
                    {producto.producto}
                  </p>

                  <p className="text-sm text-gray-600">
                    Descuento promedio:{" "}
                    <strong>{producto.descuentoPromedio}%</strong>
                  </p>

                  <p className="text-sm text-gray-600">
                    Ganancia:{" "}
                    <strong>
                      ${producto.ganancia.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </strong>
                  </p>
                </div>
              );
            }}
          />

          <Scatter
            name="Productos"
            data={datos}
            fill="#111827"
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}