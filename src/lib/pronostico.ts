export type VentaMensual = {
  anio: string;
  mes: string;
  ventas: number;
  pedidos?: number;
};

export type VentaPronosticada = {
  anio: number;
  mes: number;
  periodo: string;
  ventas: number;
};

export function generarPronostico(
  historial: VentaMensual[],
  mesesFuturos = 12
): VentaPronosticada[] {
  const n = historial.length;

  // -----------------------------
  // 1. Tendencia lineal
  // -----------------------------
  const x = historial.map((_, i) => i + 1);
  const y = historial.map((dato) => Number(dato.ventas));

  const promedioX =
    x.reduce((suma, valor) => suma + valor, 0) / n;

  const promedioY =
    y.reduce((suma, valor) => suma + valor, 0) / n;

  let numerador = 0;
  let denominador = 0;

  for (let i = 0; i < n; i++) {
    numerador +=
      (x[i] - promedioX) *
      (y[i] - promedioY);

    denominador +=
      Math.pow(x[i] - promedioX, 2);
  }

  const pendiente = numerador / denominador;

  const intercepto =
    promedioY - pendiente * promedioX;

  // -----------------------------
  // 2. Índices estacionales
  // -----------------------------
  const factoresPorMes: Record<number, number[]> = {};

  historial.forEach((dato, i) => {
    const mes = Number(dato.mes);

    const tendencia =
      intercepto + pendiente * (i + 1);

    const factor =
      Number(dato.ventas) / tendencia;

    if (!factoresPorMes[mes]) {
      factoresPorMes[mes] = [];
    }

    factoresPorMes[mes].push(factor);
  });

  const indiceEstacional: Record<number, number> = {};

  for (let mes = 1; mes <= 12; mes++) {
    const factores = factoresPorMes[mes];

    indiceEstacional[mes] =
      factores.reduce((suma, valor) => suma + valor, 0) /
      factores.length;
  }

  // -----------------------------
  // 3. Pronosticar desde enero 2018
  // -----------------------------
  const resultado: VentaPronosticada[] = [];

  for (let i = 1; i <= mesesFuturos; i++) {
    const posicion = n + i;

    const mes = ((i - 1) % 12) + 1;
    const anio = 2018 + Math.floor((i - 1) / 12);

    const tendencia =
      intercepto + pendiente * posicion;

    const ventasEstimadas =
      tendencia * indiceEstacional[mes];

    resultado.push({
      anio,
      mes,
      periodo: `${anio}-${String(mes).padStart(2, "0")}`,
      ventas: Math.round(ventasEstimadas * 100) / 100,
    });
  }

  return resultado;
}