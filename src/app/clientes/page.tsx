import db from "@/lib/db";
import Link from "next/link";
import Sidebar from "../components/Sidebar";
import GraficaSegmentos from "../components/GraficaSegmentos";
import FiltroRegion from "../components/FiltroRegion";

type Props = {
  searchParams: Promise<{
    region?: string;
  }>;
};

type Segmento = {
  segmento: string;
  ventas: number;
  ganancia: number;
  pedidos: number;
  productosVendidos: number;
  margen: number;
};

export default async function ClientesPage({ searchParams }: Props) {
  const params = await searchParams;
  const region = params.region?.trim() ?? "";

  let consultaSegmentos = `
    SELECT
      c.Segment AS segmento,
      ROUND(SUM(d.Sales), 2) AS ventas,
      ROUND(SUM(d.Profit), 2) AS ganancia,
      COUNT(DISTINCT p.OrderID) AS pedidos,
      SUM(d.Quantity) AS productosVendidos,
      ROUND(
        (SUM(d.Profit) / SUM(d.Sales)) * 100,
        2
      ) AS margen
    FROM clientes c
    JOIN pedidos p
      ON c.CustomerKey = p.CustomerKey
    JOIN detalle_pedido d
      ON p.OrderID = d.OrderID
    WHERE 1 = 1
  `;

  const valoresSegmentos: string[] = [];

  if (region) {
    consultaSegmentos += ` AND p.Region = ? `;
    valoresSegmentos.push(region);
  }

  consultaSegmentos += `
    GROUP BY c.Segment
    ORDER BY ventas DESC
  `;

  const segmentos = db
    .prepare(consultaSegmentos)
    .all(...valoresSegmentos) as Segmento[];

  const segmentoMayorVentas = segmentos[0];

  const segmentoMayorMargen = segmentos.reduce((mejor, actual) =>
    actual.margen > mejor.margen ? actual : mejor
  );

  return (
    <main className="min-h-screen bg-gray-100">
      <div className="flex">
        {/* SIDEBAR */}
        <Sidebar />

        {/* CONTENIDO */}
        <div className="flex-1 p-10">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">
              Clientes
            </h2>

            <p className="mt-2 text-gray-500">
              Análisis del comportamiento de los segmentos de clientes
            </p>
          </div>

          <section id="analisis-clientes">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Análisis de clientes
                </h3>

                <p className="mt-1 text-gray-500">
                  ¿Qué categoría de clientes se debería priorizar?
                </p>
              </div>

              <div className="flex items-end gap-3">
                <FiltroRegion regionActual={region} />

                <a
                  href="/api/resultados/clientes"
                  className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
                >
                  Descargar JSON
                </a>
              </div>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-2">            
                {/* TABLA */}
              <div className="rounded-xl bg-white p-6 shadow-sm">
  <h4 className="mb-5 font-semibold text-gray-900">
    Rendimiento por segmento
  </h4>

  <div className="overflow-x-auto">
    <table className="w-full">
      <thead>
        <tr className="border-b text-left text-sm text-gray-500">
          <th className="pb-3">Segmento</th>
          <th className="pb-3">Ventas</th>
          <th className="pb-3">Ganancia</th>
          <th className="pb-3">Margen</th>
        </tr>
      </thead>

      <tbody>
        {segmentos.map((segmento) => (
          <tr
            key={segmento.segmento}
            className="border-b text-sm text-gray-700"
          >
            <td className="py-4 font-medium">
              {segmento.segmento}
            </td>

            <td className="py-4">
              ${segmento.ventas.toLocaleString("en-US")}
            </td>

            <td className="py-4">
              ${segmento.ganancia.toLocaleString("en-US")}
            </td>

            <td className="py-4">
              {segmento.margen}%
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>

              {/* RESULTADO */}
              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Segmento recomendado a priorizar
                </p>

                <h4 className="mt-1 text-3xl font-bold text-gray-900">
                  {segmentoMayorVentas.segmento}
                </h4>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">Ventas</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      $
                      {segmentoMayorVentas.ventas.toLocaleString(
                        "en-US"
                      )}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">Ganancia</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      $
                      {segmentoMayorVentas.ganancia.toLocaleString(
                        "en-US"
                      )}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">Pedidos</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {segmentoMayorVentas.pedidos.toLocaleString(
                        "en-US"
                      )}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">Margen</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {segmentoMayorVentas.margen}%
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-lg bg-gray-50 p-4">
                  <p className="text-sm leading-6 text-gray-600">
                    Se recomienda priorizar el segmento{" "}
                    <strong>
                      {segmentoMayorVentas.segmento}
                    </strong>
                    , ya que presenta el mayor volumen de ventas,
                    la mayor ganancia total y el mayor número de
                    pedidos. Aunque{" "}
                    <strong>
                      {segmentoMayorMargen.segmento}
                    </strong>{" "}
                    presenta el mayor margen de ganancia con{" "}
                    <strong>
                      {segmentoMayorMargen.margen}%
                    </strong>
                    , su volumen de ventas es menor.
                  </p>
                </div>
              </div>
            </div>

            {/* GRÁFICA */}
            <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900">
                  Comparación de ventas y ganancias por segmento
                </h4>

                <p className="mt-1 text-sm text-gray-500">
                  Rendimiento económico de cada categoría de clientes
                </p>
              </div>

              <GraficaSegmentos datos={segmentos} />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}