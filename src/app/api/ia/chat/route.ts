import { NextRequest, NextResponse } from "next/server";

import {
  validarIntencion,
} from "@/lib/analizador";

import {
  obtenerDatosParaIA,
} from "@/lib/datosIA";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const mensaje = body.mensaje;
    const iteracionesRecibidas = Number(body.iteraciones ?? 1);

    const iteraciones =
    Number.isInteger(iteracionesRecibidas) &&
    iteracionesRecibidas >= 1 &&
    iteracionesRecibidas <= 10
      ? iteracionesRecibidas
      : 1;

    if (!mensaje || typeof mensaje !== "string") {
      return NextResponse.json(
        {
          error: "El mensaje es obligatorio.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * ETAPA 1
     * Ollama interpreta qué tipo de análisis
     * necesita realizar.
     */
    const respuestaClasificacion = await fetch(
      "http://localhost:11434/api/chat",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          model: "qwen3:1.7b",

          messages: [
            {
              role: "system",
              content: `
Tu función es interpretar preguntas empresariales
sobre una base de datos llamada SuperStore.

Debes determinar qué tipo de análisis necesita
la pregunta.

Tipos disponibles:

segmentos:
Preguntas relacionadas con categorías o segmentos
de clientes.

regiones:
Preguntas que comparan regiones, ventas regionales,
rentabilidad regional o desempeño entre regiones.

productos:
Preguntas relacionadas con productos, categorías,
pérdidas, ganancias o descuentos.

expansion:
Preguntas relacionadas con abrir un nuevo local,
expansión comercial o viabilidad comercial de
una región.

pronostico:
Preguntas sobre ventas futuras, próximo mes,
próximos seis meses, semestre o próximo año.

general:
Utilízalo solamente cuando la pregunta no encaje
en los análisis anteriores.

Las regiones existentes son:
Central
East
South
West

Los periodos disponibles son:
mes
semestre
anio

Responde ÚNICAMENTE con JSON válido.

Formato:

{
  "tipo": "tipo_de_analisis",
  "region": null,
  "periodo": null
}

Si la pregunta menciona una región, utiliza
exactamente:
Central
East
South
West

Si pregunta por el próximo mes:
"periodo": "mes"

Si pregunta por seis meses o semestre:
"periodo": "semestre"

Si pregunta por el próximo año:
"periodo": "anio"

No escribas Markdown.
No escribas explicaciones.
No escribas nada fuera del JSON.
              `,
            },

            {
              role: "user",
              content: mensaje,
            },
          ],

          stream: false,

          options: {
            temperature: 0,
          },
        }),
      }
    );

    if (!respuestaClasificacion.ok) {
      throw new Error(
        "No fue posible clasificar la pregunta."
      );
    }

    const datosClasificacion =
      await respuestaClasificacion.json();

    const textoClasificacion =
      datosClasificacion.message.content.trim();

    let clasificacionJSON;

    try {
      clasificacionJSON =
        JSON.parse(textoClasificacion);
    } catch {
      console.error(
        "Clasificación inválida:",
        textoClasificacion
      );

      throw new Error(
        "Ollama no devolvió una clasificación válida."
      );
    }

    const intencion =
      validarIntencion(clasificacionJSON);

    /*
     * ETAPA 2
     * Consultamos superstore.db utilizando
     * la intención detectada.
     */
    const datosEmpresa =
      obtenerDatosParaIA(intencion);

    /*
     * ETAPA 3
     * Ollama recibe la pregunta original
     * junto con los datos obtenidos.
     */
    const resultados = [];

for (let i = 1; i <= iteraciones; i++) {
  const respuestaAnalisis = await fetch(
    "http://localhost:11434/api/chat",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        model: "qwen3:1.7b",

        messages: [
          {
            role: "system",
            content: `
Eres un asistente especializado en análisis
empresarial de SuperStore.

Tu función es analizar los datos reales
proporcionados por el sistema y responder la
pregunta del usuario.

REGLAS IMPORTANTES:

1. Utiliza únicamente los datos proporcionados.

2. No inventes cifras ni información.

3. No afirmes que tienes acceso directo a la
base de datos. Los datos relevantes ya fueron
proporcionados por el sistema.

4. Cuando hagas una recomendación, explica
brevemente qué indicadores la sustentan.

5. Los valores de ventas y ganancias están
expresados en dólares.

6. Los valores de margen y descuento están
expresados como porcentajes.

7. Si los datos no son suficientes para responder
con certeza, indícalo claramente.

8. En preguntas de expansión comercial, analiza
ventas, ganancias, margen, pedidos y evolución
histórica. No afirmes que una apertura será
financieramente rentable porque no existen datos
de renta, salarios, inversión inicial u otros
costos de apertura.

9. En preguntas de pronóstico, las cifras futuras
ya fueron calculadas por un modelo estadístico.
Interprétalas; no generes nuevas estimaciones.

10. Responde en español de forma clara y
relativamente breve.

11. No atribuyas una cifra de un registro a otro.
Antes de mencionar una cifra, verifica que corresponda
al segmento, región o producto del que estás hablando.

12. No inventes causas para los comportamientos observados.
Por ejemplo, si cambia el margen, no atribuyas el cambio
a costos, precios u otros factores a menos que los datos
proporcionados permitan demostrarlo.

13. Distingue entre hechos observados e interpretación.
Puedes identificar tendencias y asociaciones presentes
en los datos, pero no afirmes causalidad sin evidencia.

14. Cuando una pregunta solicite priorizar, recomendar
o seleccionar una alternativa, considera en conjunto
los indicadores disponibles y explica cuál criterio
estás utilizando. No bases automáticamente la respuesta
en un solo indicador.

15. Para expansión, no respondas categóricamente que
se debe abrir o no un local. Evalúa las condiciones
comerciales observadas en los datos y explica sus
fortalezas y limitaciones.

16. Si comparas dos elementos, identifica claramente
qué cifras corresponden a cada uno.

17. No afirmes que una variable causó otra únicamente
porque existe una asociación entre ambas.

18. Si recibes una lista de productos filtrados por
pérdidas, recuerda que todos los elementos proporcionados
cumplen esa condición. No afirmes que tienen ganancias
positivas si el valor de ganancia es negativo.

19. En los pronósticos, las estimaciones fueron calculadas
mediante tendencia lineal con ajuste estacional mensual
sobre las ventas históricas. No atribuyas el cálculo a
pedidos ni a otras variables que no forman parte del
modelo.

20. Antes de responder, verifica que las comparaciones,
máximos, mínimos y cifras mencionadas coincidan con los
datos proporcionados.
            `,
          },

          {
            role: "user",
            content: `
PREGUNTA DEL USUARIO:

${mensaje}


TIPO DE ANÁLISIS IDENTIFICADO:

${JSON.stringify(intencion, null, 2)}


DATOS REALES PROPORCIONADOS POR EL SISTEMA:

${JSON.stringify(datosEmpresa, null, 2)}


Responde la pregunta utilizando estos datos.
            `,
          },
        ],

        stream: false,

        options: {
          temperature: 0.2,
        },
      }),
    }
  );

  if (!respuestaAnalisis.ok) {
    throw new Error(
      `No fue posible generar la iteración ${i}.`
    );
  }

  const datosRespuesta =
    await respuestaAnalisis.json();

  resultados.push({
    iteracion: i,

    respuesta:
      datosRespuesta.message.content.trim(),

    modelo:
      datosRespuesta.model,
  });
}

    /*
     * RESPUESTA FINAL DE NUESTRA API
     */
    return NextResponse.json({
  pregunta: mensaje,

  intencion,

  iteracionesSolicitadas:
    iteraciones,

  resultados,

  datosUtilizados:
    datosEmpresa,
});

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "No fue posible procesar la consulta con la IA.",
      },
      {
        status: 500,
      }
    );
  }
}