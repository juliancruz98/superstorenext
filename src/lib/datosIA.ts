import db from "@/lib/db";
import { IntencionAnalisis } from "@/lib/analizador";
import { generarPronostico } from "@/lib/pronostico";

type VentaMensual = {
  anio: string;
  mes: string;
  ventas: number;
  pedidos: number;
};

export function obtenerDatosParaIA(
  intencion: IntencionAnalisis
) {
  switch (intencion.tipo) {
    /*
     * 1. SEGMENTOS DE CLIENTES
     */
    case "segmentos":
      return db.prepare(`
        SELECT
          c.Segment AS segmento,
          ROUND(SUM(d.Sales), 2) AS ventas,
          ROUND(SUM(d.Profit), 2) AS ganancia,
          COUNT(DISTINCT p.OrderID) AS pedidos,
          SUM(d.Quantity) AS unidades,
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
      `).all();

    /*
     * 2. REGIONES
     */
    case "regiones":
      return db.prepare(`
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
        GROUP BY p.Region
        ORDER BY ventas DESC
      `).all();

    /*
     * 3. PRODUCTOS
     */
    case "productos":
      return db.prepare(`
        SELECT
          pr.ProductName AS producto,
          pr.Category AS categoria,
          pr.SubCategory AS subcategoria,
          ROUND(SUM(d.Sales), 2) AS ventas,
          ROUND(SUM(d.Profit), 2) AS ganancia,
          COUNT(DISTINCT d.OrderID) AS pedidos,
          SUM(d.Quantity) AS unidades,
          ROUND(
            AVG(d.Discount) * 100,
            2
          ) AS descuentoPromedio,
          ROUND(
            (SUM(d.Profit) / SUM(d.Sales)) * 100,
            2
          ) AS margen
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
        LIMIT 10
      `).all();

    /*
     * 4. EXPANSIÓN
     */
    case "expansion": {
      if (!intencion.region) {
        /*
         * Si no especificó región, entregamos
         * información de todas.
         */
        return db.prepare(`
          SELECT
            p.Region AS region,
            substr(p.OrderDate, -4) AS anio,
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
          GROUP BY
            p.Region,
            substr(p.OrderDate, -4)
          ORDER BY
            p.Region,
            anio
        `).all();
      }

      return db.prepare(`
        SELECT
          p.Region AS region,
          substr(p.OrderDate, -4) AS anio,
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
        WHERE p.Region = ?
        GROUP BY
          p.Region,
          substr(p.OrderDate, -4)
        ORDER BY anio
      `).all(intencion.region);
    }

    /*
     * 5. PRONÓSTICO
     */
    case "pronostico": {
      const historial = db.prepare(`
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
        generarPronostico(historial, 12);

      let cantidadMeses = 12;

      if (intencion.periodo === "mes") {
        cantidadMeses = 1;
      }

      if (intencion.periodo === "semestre") {
        cantidadMeses = 6;
      }

      return {
        periodoSolicitado:
          intencion.periodo ?? "anio",

        historialReciente:
          historial.slice(-12),

        pronostico:
          pronosticoCompleto.slice(
            0,
            cantidadMeses
          ),
      };
    }

    /*
     * GENERAL
     */
    default:
      return {
        mensaje:
          "No se identificó un tipo de análisis específico.",
      };
  }
}