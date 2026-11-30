import db from "@/lib/db";
import Sidebar from "../components/Sidebar";
import GraficaRegiones from "../components/GraficaRegiones";

type Region = {
  region: string;
  ventas: number;
  ganancia: number;
  pedidos: number;
  unidadesVendidas: number;
  margen: number;
};

export default function ReportesPage() {
  const regiones = db.prepare(`
    SELECT
      p.Region AS region,
      ROUND(SUM(d.Sales), 2) AS ventas,
      ROUND(SUM(d.Profit), 2) AS ganancia,
      COUNT(DISTINCT p.OrderID) AS pedidos,
      SUM(d.Quantity) AS unidadesVendidas,
      ROUND(
        (SUM(d.Profit) / SUM(d.Sales)) * 100,
        2
      ) AS margen
    FROM pedidos p
    JOIN detalle_pedido d
      ON p.OrderID = d.OrderID
    GROUP BY p.Region
    ORDER BY ventas DESC
  `).all() as Region[];

  // Región con menor margen de ganancia
  const menorMargen = regiones.reduce((menor, actual) =>
    actual.margen < menor.margen ? actual : menor
  );

  // Región con menor volumen de ventas
  const menorVentas = regiones.reduce((menor, actual) =>
    actual.ventas < menor.ventas ? actual : menor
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
              Reportes
            </h2>

            <p className="mt-2 text-gray-500">
              Análisis del rendimiento comercial de SuperStore
            </p>
          </div>

          <section>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
  <div>
    <h3 className="text-2xl font-bold text-gray-900">
      Análisis regional
    </h3>

    <p className="mt-1 text-gray-500">
      ¿En qué regiones debo ponerle atención a mis ventas para mejorarlas?
    </p>
  </div>

  <a
    href="/api/resultados/regiones"
    className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
  >
    Descargar JSON
  </a>
</div>



            {/* TABLA */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h4 className="mb-5 font-semibold text-gray-900">
                Rendimiento por región
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm text-gray-500">
                      <th className="pb-3">Región</th>
                      <th className="pb-3">Ventas</th>
                      <th className="pb-3">Ganancia</th>
                      <th className="pb-3">Pedidos</th>
                      <th className="pb-3">Unidades</th>
                      <th className="pb-3">Margen</th>
                    </tr>
                  </thead>

                  <tbody>
                    {regiones.map((region) => (
                      <tr
                        key={region.region}
                        className="border-b text-sm text-gray-700"
                      >
                        <td className="py-4 font-medium">
                          {region.region}
                        </td>

                        <td className="py-4">
                          ${region.ventas.toLocaleString("en-US")}
                        </td>

                        <td className="py-4">
                          ${region.ganancia.toLocaleString("en-US")}
                        </td>

                        <td className="py-4">
                          {region.pedidos.toLocaleString("en-US")}
                        </td>

                        <td className="py-4">
                          {region.unidadesVendidas.toLocaleString("en-US")}
                        </td>

                        <td className="py-4">
                          {region.margen}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* RESULTADOS */}
            <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">

              {/* RENTABILIDAD */}
              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Atención por rentabilidad
                </p>

                <h4 className="mt-1 text-3xl font-bold text-gray-900">
                  {menorMargen.region}
                </h4>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">
                      Margen
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      {menorMargen.margen}%
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">
                      Ganancia
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      ${menorMargen.ganancia.toLocaleString("en-US")}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-6 text-gray-600">
                  <strong>{menorMargen.region}</strong> requiere atención
                  debido a que presenta el margen de ganancia más bajo,
                  con <strong>{menorMargen.margen}%</strong>.
                </p>
              </div>

              {/* VOLUMEN */}
              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Atención por volumen comercial
                </p>

                <h4 className="mt-1 text-3xl font-bold text-gray-900">
                  {menorVentas.region}
                </h4>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">
                      Ventas
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      ${menorVentas.ventas.toLocaleString("en-US")}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">
                      Pedidos
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      {menorVentas.pedidos.toLocaleString("en-US")}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-6 text-gray-600">
                  <strong>{menorVentas.region}</strong> requiere atención
                  por presentar el menor volumen de ventas y el menor
                  número de pedidos.
                </p>
              </div>

            </div>
            <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900">
                  Comparación de ventas y ganancias por región
                </h4>

                <p className="mt-1 text-sm text-gray-500">
                  Rendimiento económico de las regiones de SuperStore
                </p>
              </div>

              <GraficaRegiones datos={regiones} />
            </div>            
          </section>
        </div>
      </div>
    </main>
  );
}