"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function FiltrosClientes() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [buscar, setBuscar] = useState(
    searchParams.get("buscar") ?? ""
  );

  const segmento = searchParams.get("segmento") ?? "";

  // Buscador automático con pequeño retraso
  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());

      if (buscar.trim()) {
        params.set("buscar", buscar.trim());
      } else {
        params.delete("buscar");
      }

      router.replace(`/clientes?${params.toString()}`);
    }, 300);

    return () => clearTimeout(timeout);
  }, [buscar, router, searchParams]);

  function cambiarSegmento(valor: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (valor) {
      params.set("segmento", valor);
    } else {
      params.delete("segmento");
    }

    router.replace(`/clientes?${params.toString()}`);
  }

  function limpiarFiltros() {
    setBuscar("");
    router.replace("/clientes");
  }

  return (
    <div className="mt-8 flex flex-wrap gap-4 rounded-xl bg-white p-5 shadow-sm">
      <input
        type="text"
        value={buscar}
        onChange={(e) => setBuscar(e.target.value)}
        placeholder="Buscar por nombre o Customer ID..."
        className="min-w-72 flex-1 rounded-lg border border-gray-300 px-4 py-2 text-gray-900 outline-none focus:border-gray-500"
      />

      <select
        value={segmento}
        onChange={(e) => cambiarSegmento(e.target.value)}
        className="rounded-lg border border-gray-300 px-4 py-2 text-gray-900"
      >
        <option value="">Todos los segmentos</option>
        <option value="Consumer">Consumer</option>
        <option value="Corporate">Corporate</option>
        <option value="Home Office">Home Office</option>
      </select>

      <button
        type="button"
        onClick={limpiarFiltros}
        className="rounded-lg border border-gray-300 px-6 py-2 text-gray-700 hover:bg-gray-50"
      >
        Limpiar
      </button>
    </div>
  );
}