import db from "@/lib/db";
import Sidebar from "./components/Sidebar";

export default function Home() {
  
  const clientes = db
    .prepare("SELECT COUNT(*) AS total FROM clientes")
    .get() as { total: number };

  const productos = db
    .prepare("SELECT COUNT(*) AS total FROM productos")
    .get() as { total: number };

  const pedidos = db
    .prepare("SELECT COUNT(*) AS total FROM pedidos")
    .get() as { total: number };

  return (
    <main className="min-h-screen bg-gray-100">
      <div className="flex">

        {/* Menú lateral */}
        <Sidebar />

        {/* Contenido */}
        <section className="ml-64 w-full p-10">

          <header>
            <h2 className="text-3xl font-bold text-gray-900">
              Dashboard
            </h2>

            <p className="mt-1 text-gray-500">
              Resumen general de SuperStore
            </p>
          </header>

          {/* Tarjetas */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-500">
                Clientes
              </p>

              <p className="mt-2 text-3xl font-bold text-gray-900">
                {clientes.total.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-500">
                Productos
              </p>

              <p className="mt-2 text-3xl font-bold text-gray-900">
                {productos.total.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-500">
                Pedidos
              </p>

              <p className="mt-2 text-3xl font-bold text-gray-900">
                {pedidos.total.toLocaleString()}
              </p>
            </div>

          </div>
          </section>
      </div>
    </main>
  );
}