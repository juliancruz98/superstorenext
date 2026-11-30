import db from "@/lib/db";
import { NextRequest } from "next/server";
import {
  generarPronostico,
  VentaMensual,
} from "@/lib/pronostico";

export async function GET(request: NextRequest) {
  const parametro =
    request.nextUrl.searchParams.get("periodo") ?? "mes";

  const periodosValidos = [
    "mes",
    "semestre",
    "anio",
  ];

  const periodo = periodosValidos.includes(parametro)
    ? parametro
    : "mes";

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

  const pronosticoCompleto =
    generarPronostico(ventasMensuales, 12);

  let cantidadMeses = 1;
  let nombrePeriodo = "Próximo mes";

  if (periodo === "semestre") {
    cantidadMeses = 6;
    nombrePeriodo = "Próximo semestre";
  }

  if (periodo === "anio") {
    cantidadMeses = 12;
    nombrePeriodo = "Próximo año";
  }

  const pronostico =
    pronosticoCompleto.slice(0, cantidadMeses);

  const ventasEstimadas = pronostico.reduce(
    (total, dato) => total + dato.ventas,
    0
  );

  const resultado = {
    id: 5,

    pregunta:
      "¿Cómo serían aproximadamente las ventas el próximo mes, semestre o año?",

    periodoSeleccionado: nombrePeriodo,

    horizonteMeses: cantidadMeses,

    respuesta: {
      ventasEstimadas:
        Math.round(ventasEstimadas * 100) / 100,

      moneda: "USD",
    },

    metodo: {
      nombre:
        "Tendencia lineal con ajuste estacional mensual",

      datosUtilizados:
        "48 meses históricos de ventas entre enero de 2014 y diciembre de 2017",

      descripcion:
        "Se calcula una tendencia lineal sobre las ventas mensuales históricas y posteriormente se ajusta cada mes utilizando su comportamiento estacional observado en el periodo histórico.",
    },

    periodoHistorico: {
      inicio: "2014-01",
      fin: "2017-12",
      meses: ventasMensuales.length,
    },

    pronostico,

    conclusion:
      `Para el periodo "${nombrePeriodo}", se estiman ventas acumuladas de ` +
      `$${ventasEstimadas.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}.`,

    observacion:
      "El resultado es una estimación estadística basada en el comportamiento histórico de las ventas. No representa ventas garantizadas y puede verse afectado por factores externos no incluidos en el dataset.",
  };

  return new Response(
    JSON.stringify(resultado, null, 2),
    {
      headers: {
        "Content-Type": "application/json",

        "Content-Disposition":
          `attachment; filename="resultado-pronostico-${periodo}.json"`,
      },
    }
  );
}