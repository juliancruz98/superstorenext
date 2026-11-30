import db from "@/lib/db";

type Producto = {
  productKey: number;
  producto: string;
  categoria: string;
  subcategoria: string;
  ventas: number;
  unidadesVendidas: number;
  ganancia: number;
  margen: number;
  descuentoPromedio: number;
  pedidos: number;
};

export async function GET() {
  const productos = db.prepare(`
    SELECT
      pr.ProductKey AS productKey,
      pr.ProductName AS producto,
      pr.Category AS categoria,
      pr.SubCategory AS subcategoria,

      ROUND(SUM(d.Sales), 2) AS ventas,

      SUM(d.Quantity) AS unidadesVendidas,

      ROUND(SUM(d.Profit), 2) AS ganancia,

      ROUND(
        (SUM(d.Profit) / SUM(d.Sales)) * 100,
        2
      ) AS margen,

      ROUND(
        AVG(d.Discount) * 100,
        2
      ) AS descuentoPromedio,

      COUNT(DISTINCT d.OrderID) AS pedidos

    FROM productos pr

    JOIN detalle_pedido d
      ON pr.ProductKey = d.ProductKey

    GROUP BY
      pr.ProductKey,
      pr.ProductName,
      pr.Category,
      pr.SubCategory

    HAVING
      SUM(d.Profit) < 0
      AND AVG(d.Discount) >= 0.30

    ORDER BY ganancia ASC

    LIMIT 5
  `).all() as Producto[];

  const mayorPerdida = productos[0];

  const resultado = {
    id: 3,

    pregunta:
      "¿Qué productos presentan mayores pérdidas asociadas a descuentos elevados?",

    alcance: "General",

    criterio: {
      condicionGanancia: "Ganancia acumulada menor a 0",
      descuentoMinimo: "30%",
      cantidadProductos: 5,
    },

    respuesta: productos.map((producto, index) => ({
      posicion: index + 1,
      producto: producto.producto,
      ganancia: producto.ganancia,
      descuentoPromedio: producto.descuentoPromedio,
    })),

    productoMayorPerdida: mayorPerdida,

    conclusion:
      `${mayorPerdida.producto} presenta la mayor pérdida acumulada ` +
      `entre los productos analizados, con $${Math.abs(
        mayorPerdida.ganancia
      ).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} de pérdida y un descuento promedio de ` +
      `${mayorPerdida.descuentoPromedio}%.`,

    observacion:
      "Los productos fueron seleccionados por presentar una ganancia acumulada negativa y un descuento promedio igual o superior al 30%. La asociación entre ambas variables no implica por sí sola que el descuento sea la causa directa de las pérdidas.",

    comparacionProductos: productos,
  };

  return new Response(
    JSON.stringify(resultado, null, 2),
    {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition":
          'attachment; filename="resultado-productos.json"',
      },
    }
  );
}