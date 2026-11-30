import db from "@/lib/db";

type Region = {
  region: string;
  ventas: number;
  ganancia: number;
  pedidos: number;
  unidadesVendidas: number;
  margen: number;
};

export async function GET() {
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

  const menorMargen = regiones.reduce((menor, actual) =>
    actual.margen < menor.margen ? actual : menor
  );

  const menorVentas = regiones.reduce((menor, actual) =>
    actual.ventas < menor.ventas ? actual : menor
  );

  const resultado = {
    id: 2,

    pregunta:
      "¿En qué regiones debo ponerle atención a mis ventas para mejorarlas?",

    alcance: "General",

    respuesta: [
      {
        region: menorMargen.region,
        motivo: "Rentabilidad",
      },
      {
        region: menorVentas.region,
        motivo: "Volumen comercial",
      },
    ],

    atencionRentabilidad: {
      region: menorMargen.region,
      ventas: menorMargen.ventas,
      ganancia: menorMargen.ganancia,
      pedidos: menorMargen.pedidos,
      unidadesVendidas: menorMargen.unidadesVendidas,
      margen: menorMargen.margen,
    },

    atencionVolumen: {
      region: menorVentas.region,
      ventas: menorVentas.ventas,
      ganancia: menorVentas.ganancia,
      pedidos: menorVentas.pedidos,
      unidadesVendidas: menorVentas.unidadesVendidas,
      margen: menorVentas.margen,
    },

    conclusion:
      `${menorMargen.region} requiere atención por rentabilidad, ` +
      `ya que presenta el margen de ganancia más bajo con ` +
      `${menorMargen.margen}%. Por otra parte, ` +
      `${menorVentas.region} requiere atención por volumen comercial, ` +
      `debido a que presenta el menor volumen de ventas y el menor número de pedidos.`,

    comparacionRegiones: regiones,
  };

  return new Response(
    JSON.stringify(resultado, null, 2),
    {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition":
          'attachment; filename="resultado-regiones.json"',
      },
    }
  );
}