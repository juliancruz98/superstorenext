import db from "@/lib/db";

type Segmento = {
  segmento: string;
  ventas: number;
  ganancia: number;
  pedidos: number;
  productosVendidos: number;
  margen: number;
};

export async function GET() {
  const segmentos = db.prepare(`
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
    GROUP BY c.Segment
    ORDER BY ventas DESC
  `).all() as Segmento[];

  const segmentoRecomendado = segmentos[0];

  const segmentoMayorMargen = segmentos.reduce((mejor, actual) =>
    actual.margen > mejor.margen ? actual : mejor
  );

  const resultado = {
    id: 1,

    pregunta:
      "¿Qué categoría de clientes se debería priorizar?",

    alcance: "General",

    respuesta: segmentoRecomendado.segmento,

    datos: {
      ventas: segmentoRecomendado.ventas,
      ganancia: segmentoRecomendado.ganancia,
      pedidos: segmentoRecomendado.pedidos,
      productosVendidos:
        segmentoRecomendado.productosVendidos,
      margen: segmentoRecomendado.margen,
    },

    conclusion:
      `${segmentoRecomendado.segmento} es el segmento recomendado ` +
      `debido a que presenta el mayor volumen de ventas, ` +
      `la mayor ganancia total y el mayor número de pedidos.`,

    observacion:
      `${segmentoMayorMargen.segmento} presenta el mayor margen ` +
      `de ganancia con ${segmentoMayorMargen.margen}%, aunque su ` +
      `volumen de ventas es menor.`,

    comparacionSegmentos: segmentos,
  };

  return new Response(
    JSON.stringify(resultado, null, 2),
    {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition":
          'attachment; filename="resultado-clientes.json"',
      },
    }
  );
}