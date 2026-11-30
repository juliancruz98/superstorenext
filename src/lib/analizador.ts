export type TipoAnalisis =
  | "segmentos"
  | "regiones"
  | "productos"
  | "expansion"
  | "pronostico"
  | "general";

export type IntencionAnalisis = {
  tipo: TipoAnalisis;
  region: string | null;
  periodo: "mes" | "semestre" | "anio" | null;
};

export function validarIntencion(
  datos: unknown
): IntencionAnalisis {
  const tiposPermitidos: TipoAnalisis[] = [
    "segmentos",
    "regiones",
    "productos",
    "expansion",
    "pronostico",
    "general",
  ];

  const regionesPermitidas = [
    "Central",
    "East",
    "South",
    "West",
  ];

  const periodosPermitidos = [
    "mes",
    "semestre",
    "anio",
  ];

  const objeto = datos as Record<string, unknown>;

  const tipo = tiposPermitidos.includes(
    objeto.tipo as TipoAnalisis
  )
    ? (objeto.tipo as TipoAnalisis)
    : "general";

  const region =
    typeof objeto.region === "string" &&
    regionesPermitidas.includes(objeto.region)
      ? objeto.region
      : null;

  const periodo =
    typeof objeto.periodo === "string" &&
    periodosPermitidos.includes(objeto.periodo)
      ? (objeto.periodo as "mes" | "semestre" | "anio")
      : null;

  return {
    tipo,
    region,
    periodo,
  };
}