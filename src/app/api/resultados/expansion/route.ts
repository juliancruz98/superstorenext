import db from "@/lib/db";
import { NextRequest } from "next/server";

type DatosRegion = {
  region: string;
  ventas: number;
  ganancia: number;
  pedidos: number;
  unidades: number;
  margen: number;
};

type Crecimiento = {
  crecimientoVentas: number;
  crecimientoGanancia: number;
  crecimientoPedidos: number;
};

type Historial = {
  anio: string;
  ventas: number;
  ganancia: number;
  pedidos: number;
};

export async function GET(request: NextRequest) {
  const regionParametro =
    request.nextUrl.searchParams.get("region") ?? "West";

  const regionesValidas = [
    "Central",
    "East",
    "South",
    "West",
  ];

  const region = regionesValidas.includes(regionParametro)
    ? regionParametro
    : "West";

  // Rendimiento 2017 de todas las regiones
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
        AND substr(p.OrderDate, -4)
            IN ('2016', '2017')

      GROUP BY
        p.Region,
        substr(p.OrderDate, -4)
    )

    SELECT
      ROUND(
        ((r2017.ventas - r2016.ventas)
        / r2016.ventas) * 100,
        2
      ) AS crecimientoVentas,

      ROUND(
        ((r2017.ganancia - r2016.ganancia)
        / r2016.ganancia) * 100,
        2
      ) AS crecimientoGanancia,

      ROUND(
        (
          (CAST(r2017.pedidos AS REAL)
          - r2016.pedidos)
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
  `).get(region) as Crecimiento;

  // Historial 2014 - 2017
  const historial = db.prepare(`
    SELECT
      substr(p.OrderDate, -4) AS anio,
      ROUND(SUM(d.Sales), 2) AS ventas,
      ROUND(SUM(d.Profit), 2) AS ganancia,
      COUNT(DISTINCT p.OrderID) AS pedidos

    FROM pedidos p

    JOIN detalle_pedido d
      ON p.OrderID = d.OrderID

    WHERE p.Region = ?

    GROUP BY substr(p.OrderDate, -4)

    ORDER BY anio
  `).all(region) as Historial[];

  // Promedios regionales
  const promedioVentas =
    regiones.reduce((total, r) => total + r.ventas, 0) /
    regiones.length;

  const promedioMargen =
    regiones.reduce((total, r) => total + r.margen, 0) /
    regiones.length;

  let puntos = 0;

  if (datosRegion.ventas >= promedioVentas) puntos++;
  if (datosRegion.margen >= promedioMargen) puntos++;
  if (crecimiento.crecimientoVentas > 0) puntos++;
  if (crecimiento.crecimientoGanancia > 0) puntos++;

  let evaluacion: string;

  if (puntos >= 4) {
    evaluacion = "Condiciones comerciales favorables";
  } else if (puntos >= 2) {
    evaluacion = "Condiciones comerciales moderadas";
  } else {
    evaluacion = "Requiere precaución";
  }

  const resultado = {
    id: 4,

    pregunta:
      "¿Qué tan viable comercialmente sería abrir un nuevo local en una determinada región?",

    regionEvaluada: region,

    respuesta: evaluacion,

    indicadoresFavorables: {
      obtenidos: puntos,
      total: 4,
    },

    datos2017: datosRegion,

    crecimiento2016a2017: crecimiento,

    criterio: {
      ventas:
        "Ventas 2017 iguales o superiores al promedio regional",
      margen:
        "Margen 2017 igual o superior al promedio regional",
      crecimientoVentas:
        "Crecimiento de ventas positivo entre 2016 y 2017",
      crecimientoGanancia:
        "Crecimiento de ganancia positivo entre 2016 y 2017",
    },

    conclusion:
      `La región ${region} obtuvo ${puntos} de 4 ` +
      `indicadores comerciales favorables. La evaluación resultante es: ` +
      `${evaluacion}.`,

    observacion:
      "Esta evaluación representa viabilidad comercial basada en el comportamiento histórico del dataset. No constituye un estudio completo de rentabilidad financiera, ya que no se dispone de información sobre inversión inicial, renta, salarios, impuestos u otros costos de apertura.",

    historial,
  };

  return new Response(
    JSON.stringify(resultado, null, 2),
    {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition":
          `attachment; filename="resultado-expansion-${region.toLowerCase()}.json"`,
      },
    }
  );
}