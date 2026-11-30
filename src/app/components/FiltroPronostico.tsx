"use client";

import { useRouter } from "next/navigation";

type Props = {
  periodoActual: string;
};

export default function FiltroPronostico({
  periodoActual,
}: Props) {
  const router = useRouter();

  function cambiarPeriodo(periodo: string) {
    router.replace(
      `/pronosticos?periodo=${periodo}`,
      { scroll: false }
    );
  }

  return (
    <div>
      <label
        htmlFor="periodo"
        className="mb-2 block text-sm font-medium text-gray-700"
      >
        Periodo a pronosticar
      </label>

      <select
        id="periodo"
        value={periodoActual}
        onChange={(e) => cambiarPeriodo(e.target.value)}
        className="min-w-52 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900"
      >
        <option value="mes">Próximo mes</option>
        <option value="semestre">Próximo semestre</option>
        <option value="anio">Próximo año</option>
      </select>
    </div>
  );
}