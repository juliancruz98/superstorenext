"use client";

import { useRouter } from "next/navigation";

type Props = {
  regionActual: string;
};

export default function FiltroRegion({ regionActual }: Props) {
  const router = useRouter();

  function cambiarRegion(nuevaRegion: string) {
  const url = nuevaRegion
    ? `/clientes?region=${encodeURIComponent(nuevaRegion)}#analisis-clientes`
    : "/clientes#analisis-clientes";

  router.replace(url, { scroll: false });
}

  return (
    <div>
      <label
        htmlFor="region"
        className="mb-2 block text-sm font-medium text-gray-700"
      >
        Región
      </label>

      <select
        id="region"
        value={regionActual}
        onChange={(e) => cambiarRegion(e.target.value)}
        className="min-w-52 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900"
      >
        <option value="">Todas las regiones</option>
        <option value="Central">Central</option>
        <option value="East">East</option>
        <option value="South">South</option>
        <option value="West">West</option>
      </select>
    </div>
  );
}