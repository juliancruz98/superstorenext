"use client";

import { useRouter } from "next/navigation";

type Props = {
  regionActual: string;
};

export default function FiltroRegionExpansion({
  regionActual,
}: Props) {
  const router = useRouter();

  function cambiarRegion(region: string) {
    router.replace(
      `/expansion?region=${encodeURIComponent(region)}`,
      { scroll: false }
    );
  }

  return (
    <div>
      <label
        htmlFor="regionExpansion"
        className="mb-2 block text-sm font-medium text-gray-700"
      >
        Región a evaluar
      </label>

      <select
        id="regionExpansion"
        value={regionActual}
        onChange={(e) => cambiarRegion(e.target.value)}
        className="min-w-52 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900"
      >
        <option value="Central">Central</option>
        <option value="East">East</option>
        <option value="South">South</option>
        <option value="West">West</option>
      </select>
    </div>
  );
}