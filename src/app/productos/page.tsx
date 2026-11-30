import db from "@/lib/db";
import GraficaProductos from "../components/GraficaProductos";
import Sidebar from "../components/Sidebar";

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

export default function Productos() {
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

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* Sidebar */}
      <Sidebar />

      {/* Contenido */}
      <main className="flex-1 p-8">

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Productos
          </h2>

          <p className="mt-1 text-gray-500">
            Análisis del rendimiento de los productos
          </p>
        </div>

        <section>
         <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
  <div>
    <h3 className="text-2xl font-bold text-gray-900">
      Análisis de descuentos y pérdidas
    </h3>

    <p className="mt-1 text-gray-500">
      ¿Qué productos presentan mayores pérdidas asociadas a descuentos elevados?
    </p>
  </div>

  <a
    href="/api/resultados/productos"
    className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
  >
    Descargar JSON
  </a>
</div>

          {/* Tabla */}
          <div className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="border-b border-gray-200 p-6">
              <h4 className="font-semibold text-gray-900">
                Productos que requieren atención
              </h4>

              <p className="mt-1 text-sm text-gray-500">
                Productos con pérdida acumulada y descuento promedio igual o superior al 30%
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-sm text-gray-600">
                  <tr>
                    <th className="px-6 py-4">Producto</th>
                    <th className="px-6 py-4">Subcategoría</th>
                    <th className="px-6 py-4">Ventas</th>
                    <th className="px-6 py-4">Ganancia</th>
                    <th className="px-6 py-4">Margen</th>
                    <th className="px-6 py-4">Descuento</th>
                  </tr>
                </thead>

                <tbody>
                  {productos.map((producto) => (
                    <tr
                      key={producto.productKey}
                      className="border-t border-gray-100"
                    >
                      <td className="max-w-80 px-6 py-4 font-medium text-gray-900">
                        {producto.producto}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {producto.subcategoria}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        ${producto.ventas.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-block rounded-md bg-red-50 px-2.5 py-1 font-semibold text-red-700">
                          ${producto.ganancia.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-block rounded-md bg-red-50 px-2.5 py-1 font-semibold text-red-700">
                          {producto.margen}%
                        </span>
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {producto.descuentoPromedio}%
                      </td>                     
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Resultado principal */}
          <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Producto con mayor pérdida
            </p>

            <h4 className="mt-2 text-2xl font-bold text-gray-900">
              {mayorPerdida.producto}
            </h4>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-gray-500">
                  Pérdida acumulada
                </p>
                <p className="mt-1 text-xl font-semibold text-red-600">
                  ${mayorPerdida.ganancia.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Margen
                </p>
                <p className="mt-1 text-xl font-semibold text-gray-900">
                  {mayorPerdida.margen}%
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Descuento promedio
                </p>
                <p className="mt-1 text-xl font-semibold text-gray-900">
                  {mayorPerdida.descuentoPromedio}%
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-6 text-gray-600">
              Este producto presenta la mayor pérdida acumulada entre los
              productos analizados con descuentos promedio iguales o superiores
              al 30%, por lo que requiere especial atención en su estrategia
              de descuentos y rentabilidad.
            </p>
          </div>
          <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
  <div className="mb-6">
    <h4 className="font-semibold text-gray-900">
      Relación entre descuentos y pérdidas
    </h4>

    <p className="mt-1 text-sm text-gray-500">
      Comparación del descuento promedio y la ganancia acumulada
      de los productos que requieren atención.
    </p>
  </div>

  <GraficaProductos datos={productos} />

  <p className="mt-4 text-sm text-gray-500">
    Cada punto representa un producto. El eje horizontal muestra
    su descuento promedio y el eje vertical su ganancia acumulada.
  </p>
</div>

        </section>
      </main>
    </div>
  );
}