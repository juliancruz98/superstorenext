import db from "@/lib/db";
import Sidebar from "../components/Sidebar";
import FiltroRegionExpansion from "../components/FiltroRegionExpansion";
import GraficaExpansion from "../components/GraficaExpansion";

type HistorialRegion = {
  anio: string;
  ventas: number;
};

type Props = {
  searchParams: Promise<{ region?: string }>;
};

type DatosRegion = {
  region: string;
  ventas: number;
  ganancia: number;
  pedidos: number;
  unidades: number;
  margen: number;
};

type CrecimientoRegion = {
  region: string;
  crecimientoVentas: number;
  crecimientoGanancia: number;
  crecimientoPedidos: number;
};

export default async function Expansion({ searchParams }: Props) {
  const params = await searchParams;

  const regionesValidas = ["Central", "East", "South", "West"];

  const region =
    params.region && regionesValidas.includes(params.region)
      ? params.region
      : "West";

  // Datos de 2017 de todas las regiones
  const regiones = db.prepare(`
    SELECT
      p.Region AS region,
      ROUND(SUM(d.Sales), 2) AS ventas,
      ROUND(SUM(d.Profit), 2) AS ganancia,
      COUNT(DISTINCT p.OrderID) AS pedidos,
      SUM(d.Quantity) AS unidades,
      ROUND(
        (SUM(d.Profit) / SUM(d.Sales)) * 100,
        2
      ) AS margen
    FROM pedidos p
    JOIN detalle_pedido d
      ON p.OrderID = d.OrderID
    WHERE substr(p.OrderDate, -4) = '2017'
    GROUP BY p.Region
  `).all() as DatosRegion[];

  const datosRegion = regiones.find(
    (r) => r.region === region
  )!;

  const historial = db.prepare(`
  SELECT
    substr(p.OrderDate, -4) AS anio,
    ROUND(SUM(d.Sales), 2) AS ventas

  FROM pedidos p

  JOIN detalle_pedido d
    ON p.OrderID = d.OrderID

  WHERE p.Region = ?

  GROUP BY substr(p.OrderDate, -4)

  ORDER BY anio
`).all(region) as HistorialRegion[];

  // Crecimiento 2016 -> 2017
  const crecimiento = db.prepare(`
    WITH rendimiento AS (
      SELECT
        p.Region AS region,
        substr(p.OrderDate, -4) AS anio,
        SUM(d.Sales) AS ventas,
        SUM(d.Profit) AS ganancia,
        COUNT(DISTINCT p.OrderID) AS pedidos
      FROM pedidos p
      JOIN detalle_pedido d
        ON p.OrderID = d.OrderID
      WHERE
        p.Region = ?
        AND substr(p.OrderDate, -4) IN ('2016', '2017')
      GROUP BY
        p.Region,
        substr(p.OrderDate, -4)
    )

    SELECT
      r2017.region,

      ROUND(
        ((r2017.ventas - r2016.ventas) / r2016.ventas) * 100,
        2
      ) AS crecimientoVentas,

      ROUND(
        ((r2017.ganancia - r2016.ganancia) / r2016.ganancia) * 100,
        2
      ) AS crecimientoGanancia,

      ROUND(
        (
          (CAST(r2017.pedidos AS REAL) - r2016.pedidos)
          / r2016.pedidos
        ) * 100,
        2
      ) AS crecimientoPedidos

    FROM rendimiento r2016

    JOIN rendimiento r2017
      ON r2016.region = r2017.region

    WHERE
      r2016.anio = '2016'
      AND r2017.anio = '2017'
  `).get(region) as CrecimientoRegion;

  // Promedios regionales de 2017
  const promedioVentas =
    regiones.reduce((total, r) => total + r.ventas, 0) /
    regiones.length;

  const promedioMargen =
    regiones.reduce((total, r) => total + r.margen, 0) /
    regiones.length;

  // Evaluación sencilla y transparente
  let puntos = 0;

  if (datosRegion.ventas >= promedioVentas) puntos++;
  if (datosRegion.margen >= promedioMargen) puntos++;
  if (crecimiento.crecimientoVentas > 0) puntos++;
  if (crecimiento.crecimientoGanancia > 0) puntos++;

  let evaluacion = "";

  if (puntos >= 4) {
    evaluacion = "Condiciones comerciales favorables";
  } else if (puntos >= 2) {
    evaluacion = "Condiciones comerciales moderadas";
  } else {
    evaluacion = "Requiere precaución";
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <main className="flex-1 p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Expansión
          </h2>

          <p className="mt-1 text-gray-500">
            Análisis de viabilidad comercial por región
          </p>
        </div>

        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">
                Expansión regional
              </h3>

              <p className="mt-1 text-gray-500">
                ¿Qué tan viable comercialmente sería abrir un nuevo local
                en una determinada región?
              </p>
            </div>

            <div className="flex flex-wrap items-end gap-3">
            <FiltroRegionExpansion regionActual={region} />

            <a
                href={`/api/resultados/expansion?region=${encodeURIComponent(region)}`}
                className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
            >
                Descargar JSON
            </a>
        </div>
          </div>

          {/* Indicadores */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500">
                Ventas 2017
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900">
                ${datosRegion.ventas.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500">
                Ganancia 2017
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900">
                ${datosRegion.ganancia.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500">
                Margen 2017
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900">
                {datosRegion.margen}%
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500">
                Pedidos 2017
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900">
                {datosRegion.pedidos}
              </p>
            </div>
          </div>

          {/* Tendencia */}
          <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
            <h4 className="font-semibold text-gray-900">
              Crecimiento 2016 → 2017
            </h4>

            <div className="mt-5 grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-sm text-gray-500">
                  Ventas
                </p>

                <p className="mt-1 text-xl font-semibold text-gray-900">
                  {crecimiento.crecimientoVentas > 0 ? "+" : ""}
                  {crecimiento.crecimientoVentas}%
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Ganancia
                </p>

                <p className="mt-1 text-xl font-semibold text-gray-900">
                  {crecimiento.crecimientoGanancia > 0 ? "+" : ""}
                  {crecimiento.crecimientoGanancia}%
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Pedidos
                </p>

                <p className="mt-1 text-xl font-semibold text-gray-900">
                  {crecimiento.crecimientoPedidos > 0 ? "+" : ""}
                  {crecimiento.crecimientoPedidos}%
                </p>
              </div>
            </div>
          </div>

          {/* Evaluación */}
          <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Evaluación comercial
            </p>

            <h4 className="mt-2 text-2xl font-bold text-gray-900">
              {evaluacion}
            </h4>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              La evaluación considera las ventas y el margen de la
              región en comparación con el promedio regional, además
              del crecimiento de ventas y ganancias entre 2016 y 2017.
            </p>

            <p className="mt-3 text-sm text-gray-500">
              Indicadores favorables: {puntos} de 4
            </p>
          </div>
          <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-6">
                <h4 className="font-semibold text-gray-900">
                Evolución histórica de ventas
                </h4>

                <p className="mt-1 text-sm text-gray-500">
                Comportamiento de las ventas de {region} entre 2014 y 2017.
                </p>
          </div>
            <GraficaExpansion datos={historial} />
            </div>
        </section>
      </main>
    </div>
  );
}