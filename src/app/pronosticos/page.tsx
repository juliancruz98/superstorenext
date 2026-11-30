import db from "@/lib/db";

import Sidebar from "../components/Sidebar";
import FiltroPronostico from "../components/FiltroPronostico";
import GraficaPronostico from "../components/GraficaPronostico";

import { generarPronostico } from "@/lib/pronostico";

type VentaMensual = {
  anio: string;
  mes: string;
  ventas: number;
  pedidos: number;
};

type Props = {
  searchParams: Promise<{ periodo?: string }>;
};

export default async function Pronosticos({
  searchParams,
}: Props) {
  const params = await searchParams;

  const periodosValidos = ["mes", "semestre", "anio"];

  const periodo =
    params.periodo &&
    periodosValidos.includes(params.periodo)
      ? params.periodo
      : "mes";

  // Obtener ventas mensuales históricas
  const ventasMensuales = db.prepare(`
    SELECT
      substr(p.OrderDate, -4) AS anio,

      CASE
        WHEN instr(p.OrderDate, '/') = 2
          THEN '0' || substr(p.OrderDate, 1, 1)
        ELSE substr(p.OrderDate, 1, 2)
      END AS mes,

      ROUND(SUM(d.Sales), 2) AS ventas,
      COUNT(DISTINCT p.OrderID) AS pedidos

    FROM pedidos p

    JOIN detalle_pedido d
      ON p.OrderID = d.OrderID

    GROUP BY
      substr(p.OrderDate, -4),

      CASE
        WHEN instr(p.OrderDate, '/') = 2
          THEN '0' || substr(p.OrderDate, 1, 1)
        ELSE substr(p.OrderDate, 1, 2)
      END

    ORDER BY anio, mes
  `).all() as VentaMensual[];

  // Generar los 12 meses posibles del pronóstico
  const pronosticoCompleto =
    generarPronostico(ventasMensuales, 12);

  // Determinar cuántos meses mostrar
  let cantidadMeses = 1;

  if (periodo === "semestre") {
    cantidadMeses = 6;
  }

  if (periodo === "anio") {
    cantidadMeses = 12;
  }

  // Tomar únicamente el periodo seleccionado
  const pronosticoSeleccionado =
    pronosticoCompleto.slice(0, cantidadMeses);

  // Calcular ventas acumuladas estimadas
  const ventasEstimadas =
    pronosticoSeleccionado.reduce(
      (total, dato) => total + dato.ventas,
      0
    );

  // Ventas reales de 2017 para la gráfica
  const ventas2017 = ventasMensuales
    .filter((dato) => dato.anio === "2017")
    .map((dato) => ({
      periodo: `${dato.anio}-${dato.mes}`,
      real: dato.ventas,
      pronostico: null,
    }));

  // La gráfica respeta el periodo seleccionado
  const datosPronosticoGrafica =
    pronosticoSeleccionado.map((dato) => ({
      periodo: dato.periodo,
      real: null,
      pronostico: dato.ventas,
    }));

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <main className="flex-1 p-8">
        {/* Encabezado */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Pronósticos
          </h2>

          <p className="mt-1 text-gray-500">
            Estimación de ventas futuras a partir del
            comportamiento histórico.
          </p>
        </div>

        <section>
          <div className="rounded-xl bg-white p-6 shadow-sm">

            {/* Pregunta + selector + JSON */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  ¿Cómo serían aproximadamente las ventas el próximo
                  mes, semestre o año?
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Pronóstico calculado a partir de 48 meses de ventas
                  históricas entre 2014 y 2017.
                </p>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <FiltroPronostico
                  periodoActual={periodo}
                />

                <a
                  href={`/api/resultados/pronosticos?periodo=${periodo}`}
                  className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
                >
                  Descargar JSON
                </a>
              </div>
            </div>

            {/* Indicadores */}
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-gray-50 p-5">
                <p className="text-sm text-gray-500">
                  Periodo
                </p>

                <p className="mt-2 text-xl font-bold text-gray-900">
                  {periodo === "mes"
                    ? "Próximo mes"
                    : periodo === "semestre"
                      ? "Próximo semestre"
                      : "Próximo año"}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-5">
                <p className="text-sm text-gray-500">
                  Ventas estimadas
                </p>

                <p className="mt-2 text-xl font-bold text-gray-900">
                  $
                  {ventasEstimadas.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-5">
                <p className="text-sm text-gray-500">
                  Meses estimados
                </p>

                <p className="mt-2 text-xl font-bold text-gray-900">
                  {cantidadMeses}
                </p>
              </div>
            </div>

            {/* Detalle */}
            {/* Detalle */}
<div className="mt-8">
  <h4 className="font-semibold text-gray-900">
    Detalle del pronóstico
  </h4>

  <div
    className={`mt-4 grid gap-6 ${
      cantidadMeses > 1 ? "md:grid-cols-2" : "grid-cols-1"
    }`}
  >
    {(() => {
      // Próximo mes: una sola tabla
      if (cantidadMeses === 1) {
        return (
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr className="text-sm text-gray-500">
                  <th className="px-4 py-3">
                    Periodo
                  </th>

                  <th className="px-4 py-3">
                    Ventas estimadas
                  </th>
                </tr>
              </thead>

              <tbody>
                {pronosticoSeleccionado.map((dato) => (
                  <tr
                    key={dato.periodo}
                    className="border-t border-gray-200"
                  >
                    <td className="px-4 py-3 text-gray-700">
                      {dato.periodo}
                    </td>

                    <td className="px-4 py-3 font-medium text-gray-900">
                      $
                      {dato.ventas.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      // Semestre: 3 + 3
      // Año: 6 + 6
      const mitad =
        cantidadMeses === 6 ? 3 : 6;

      const primeraMitad =
        pronosticoSeleccionado.slice(0, mitad);

      const segundaMitad =
        pronosticoSeleccionado.slice(mitad);

      const grupos = [
        primeraMitad,
        segundaMitad,
      ];

      return grupos.map((grupo, indice) => (
        <div
          key={indice}
          className="overflow-hidden rounded-lg border border-gray-200"
        >
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr className="text-sm text-gray-500">
                <th className="px-4 py-3">
                  Periodo
                </th>

                <th className="px-4 py-3">
                  Ventas estimadas
                </th>
              </tr>
            </thead>

            <tbody>
              {grupo.map((dato) => (
                <tr
                  key={dato.periodo}
                  className="border-t border-gray-200"
                >
                  <td className="px-4 py-3 text-gray-700">
                    {dato.periodo}
                  </td>

                  <td className="px-4 py-3 font-medium text-gray-900">
                    $
                    {dato.ventas.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ));
    })()}
  </div>
</div>


            {/* Gráfica */}
            {/* Gráficas */}
<div className="mt-10">
  <h4 className="text-lg font-semibold text-gray-900">
    Ventas históricas y pronóstico
  </h4>

  <p className="mt-1 text-sm text-gray-500">
    Las ventas reales y las estimaciones se muestran
    por separado para facilitar su comparación.
  </p>

  {/* Ventas reales */}
  <div className="mt-6 rounded-xl border border-gray-200 p-5">
    <h5 className="font-semibold text-gray-900">
      Ventas reales de 2017
    </h5>

    <p className="mt-1 text-sm text-gray-500">
      Comportamiento mensual registrado durante 2017.
    </p>

    <div className="mt-5">
      <GraficaPronostico
        datos={ventas2017}
        tipo="real"
      />
    </div>
  </div>

  {/* Pronóstico */}
  <div className="mt-6 rounded-xl border border-gray-200 p-5">
    <h5 className="font-semibold text-gray-900">
      Pronóstico de ventas
    </h5>

    <p className="mt-1 text-sm text-gray-500">
      Ventas estimadas para el periodo seleccionado.
    </p>

    <div className="mt-5">
      <GraficaPronostico
        datos={datosPronosticoGrafica}
        tipo="pronostico"
      />
    </div>
  </div>
</div>

            {/* Observación */}
            <div className="mt-6 rounded-lg bg-gray-50 p-4">
              <p className="text-sm leading-6 text-gray-600">
                Las cifras mostradas son estimaciones obtenidas a
                partir de la tendencia histórica y del comportamiento
                estacional mensual de las ventas. No representan
                ventas garantizadas.
              </p>
            </div>

          </div>
        </section>
      </main>
    </div>
  );
}