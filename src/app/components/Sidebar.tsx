"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const opciones = [
  { nombre: "Dashboard", ruta: "/" },
  { nombre: "Clientes", ruta: "/clientes" },
  { nombre: "Productos", ruta: "/productos" },
  { nombre: "Pronósticos", ruta: "/pronosticos" },
  { nombre: "Reportes", ruta: "/reportes" },
  { nombre: "Expansión", ruta: "/expansion" },
  { nombre: "Chat IA", ruta: "/ia" },
  
];

export default function Sidebar() {
  const pathname = usePathname();

  function estaActivo(ruta: string) {
    if (ruta === "/") {
      return pathname === "/";
    }

    return pathname.startsWith(ruta);
  }

  return (
    <aside className="sticky top-0 h-screen w-64 shrink-0 bg-gray-900 p-6 text-white">
      <h1 className="mb-10 text-2xl font-bold">
        SuperStore
      </h1>

      <nav className="space-y-2">
        {opciones.map((opcion) => {
          const activo = estaActivo(opcion.ruta);

          return (
            <Link
              key={opcion.ruta}
              href={opcion.ruta}
              className={`block rounded-lg px-4 py-3 transition ${
                activo
                  ? "bg-gray-800 font-medium text-white"
                  : "text-gray-200 hover:bg-gray-800 hover:text-white"
              }`}
            >
              {opcion.nombre}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}