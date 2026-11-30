"use client";

import { useState } from "react";
import Sidebar from "../components/Sidebar";

type Intencion = {
  tipo: string;
  region: string | null;
  periodo: string | null;
};

type MensajeChat = {
  id: number;
  rol: "usuario" | "ia";
  contenido: string;

  pregunta?: string;
  modelo?: string;
  intencion?: Intencion;
  datosUtilizados?: unknown;

  iteracion?: number;
  totalIteraciones?: number;
};

type ResultadoAPI = {
  iteracion: number;
  respuesta: string;
  modelo: string;
};

export default function ChatIA() {
  const [mensaje, setMensaje] = useState("");
  const [iteraciones, setIteraciones] = useState(1);
  const [mensajes, setMensajes] = useState<MensajeChat[]>([]);
  const [cargando, setCargando] = useState(false);

  async function enviarMensaje() {
    const pregunta = mensaje.trim();

    if (!pregunta || cargando) return;

    /*
     * Agregamos la pregunta una sola vez
     * al historial.
     */
    const mensajeUsuario: MensajeChat = {
      id: Date.now(),
      rol: "usuario",
      contenido: pregunta,
      totalIteraciones: iteraciones,
    };

    setMensajes((anteriores) => [
      ...anteriores,
      mensajeUsuario,
    ]);

    setMensaje("");
    setCargando(true);

    try {
      const response = await fetch("/api/ia/chat", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          mensaje: pregunta,
          iteraciones: iteraciones,
        }),
      });

      const datos = await response.json();

      if (!response.ok) {
        throw new Error(
          datos.error ||
            "No fue posible obtener una respuesta."
        );
      }

      /*
       * Convertimos cada resultado de Ollama
       * en un mensaje independiente.
       */
      const respuestasIA: MensajeChat[] =
        datos.resultados.map(
          (
            resultado: ResultadoAPI,
            indice: number
          ) => ({
            id:
              Date.now() +
              indice +
              1,

            rol: "ia",

            contenido:
              resultado.respuesta,

            pregunta:
              datos.pregunta,

            modelo:
              resultado.modelo,

            intencion:
              datos.intencion,

            datosUtilizados:
              datos.datosUtilizados,

            iteracion:
              resultado.iteracion,

            totalIteraciones:
              datos.iteracionesSolicitadas,
          })
        );

      /*
       * Agregamos todas las iteraciones
       * al historial.
       */
      setMensajes((anteriores) => [
        ...anteriores,
        ...respuestasIA,
      ]);
    } catch (error) {
      console.error(error);

      const mensajeError: MensajeChat = {
        id: Date.now() + 1,
        rol: "ia",
        contenido:
          "No fue posible obtener una respuesta de la IA.",
      };

      setMensajes((anteriores) => [
        ...anteriores,
        mensajeError,
      ]);
    } finally {
      setCargando(false);
    }
  }

  function manejarTecla(
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      enviarMensaje();
    }
  }

  /*
   * Generamos el JSON individual
   * correspondiente a cada iteración.
   */
  function descargarJSON(
    item: MensajeChat
  ) {
    if (
      item.rol !== "ia" ||
      !item.iteracion
    ) {
      return;
    }

    const resultado = {
      tipo: "analisis_ia",

      iteracion:
        item.iteracion,

      totalIteraciones:
        item.totalIteraciones,

      pregunta:
        item.pregunta,

      modelo:
        item.modelo,

      intencion:
        item.intencion,

      respuestaIA:
        item.contenido,

      datosUtilizados:
        item.datosUtilizados,
    };

    const contenido =
      JSON.stringify(
        resultado,
        null,
        2
      );

    const blob = new Blob(
      [contenido],
      {
        type:
          "application/json;charset=utf-8",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const enlace =
      document.createElement("a");

    enlace.href = url;

    const tipo =
      item.intencion?.tipo ??
      "analisis";

    let nombreArchivo =
      `resultado-ia-${tipo}`;

    if (item.intencion?.region) {
      nombreArchivo +=
        `-${item.intencion.region.toLowerCase()}`;
    }

    if (item.intencion?.periodo) {
      nombreArchivo +=
        `-${item.intencion.periodo}`;
    }

    /*
     * Cada JSON tiene su número
     * de iteración.
     */
    nombreArchivo +=
      `-iteracion-${item.iteracion}`;

    enlace.download =
      `${nombreArchivo}.json`;

    document.body.appendChild(
      enlace
    );

    enlace.click();

    document.body.removeChild(
      enlace
    );

    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <main className="flex-1 p-8">
        <div className="mx-auto max-w-5xl">

          {/* Encabezado */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">
              Chat IA
            </h2>

            <p className="mt-1 text-gray-500">
              Asistente inteligente para el análisis de
              SuperStore.
            </p>
          </div>

          {/* Contenedor principal */}
          <div className="overflow-hidden rounded-xl bg-white shadow-sm">

            {/* Conversación */}
            <div className="min-h-[500px] space-y-6 p-6">

              {mensajes.length === 0 && (
                <div className="flex min-h-[450px] items-center justify-center">
                  <div className="max-w-lg text-center">

                    <h3 className="text-xl font-semibold text-gray-900">
                      Analiza los datos de SuperStore
                    </h3>

                    <p className="mt-2 text-gray-500">
                      Realiza una pregunta empresarial y
                      selecciona el número de iteraciones
                      que deseas ejecutar.
                    </p>

                  </div>
                </div>
              )}

              {mensajes.map((item) => (
                <div
                  key={item.id}
                  className={`flex ${
                    item.rol === "usuario"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-5 py-4 ${
                      item.rol === "usuario"
                        ? "bg-gray-900 text-white"
                        : "bg-gray-100 text-gray-900"
                    }`}
                  >

                    {/* Encabezado de burbuja */}
                    <p
                      className={`mb-2 text-xs font-semibold uppercase tracking-wide ${
                        item.rol === "usuario"
                          ? "text-gray-300"
                          : "text-gray-500"
                      }`}
                    >
                      {item.rol === "usuario"
                        ? "Tú"
                        : item.iteracion
                          ? `IA · Iteración ${item.iteracion} de ${item.totalIteraciones}`
                          : "IA"}
                    </p>

                    {/* Contenido */}
                    <p className="whitespace-pre-wrap leading-7">
                      {item.contenido}
                    </p>

                    {/* Iteraciones solicitadas */}
                    {item.rol === "usuario" &&
                      item.totalIteraciones && (
                        <p className="mt-3 text-xs text-gray-300">
                          Iteraciones solicitadas:{" "}
                          {item.totalIteraciones}
                        </p>
                      )}

                    {/* Descargar JSON */}
                    {item.rol === "ia" &&
                      item.pregunta &&
                      item.intencion &&
                      item.iteracion && (
                        <div className="mt-4 border-t border-gray-200 pt-4">

                          <button
                            onClick={() =>
                              descargarJSON(item)
                            }
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                          >
                            Descargar JSON · Iteración{" "}
                            {item.iteracion}
                          </button>

                        </div>
                      )}

                  </div>
                </div>
              ))}

              {/* Indicador de carga */}
              {cargando && (
  <div className="flex justify-start">
    <div className="rounded-2xl bg-gray-100 px-5 py-4">

      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
        IA
      </p>

      <div className="flex items-center gap-3">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-800" />

        <p className="text-gray-500">
          Ejecutando {iteraciones}{" "}
          {iteraciones === 1
            ? "iteración"
            : "iteraciones"}
          ...
        </p>
      </div>

    </div>
  </div>
)}

            </div>

            {/* Área para escribir */}
            <div className="border-t border-gray-200 bg-gray-50 p-5">

              <div className="flex items-end gap-3">

                {/* Pregunta */}
                <textarea
                  value={mensaje}
                  onChange={(e) =>
                    setMensaje(e.target.value)
                  }
                  onKeyDown={manejarTecla}
                  placeholder="Escribe una pregunta sobre SuperStore..."
                  rows={2}
                  disabled={cargando}
                  className="flex-1 resize-none rounded-xl border border-gray-300 bg-white p-4 text-gray-900 outline-none focus:border-gray-500 disabled:bg-gray-100"
                />

                {/* Número de iteraciones */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-500">
                    Iteraciones
                  </label>

                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={iteraciones}
                    disabled={cargando}
                    onChange={(e) => {
                      const valor =
                        Number(e.target.value);

                      if (
                        valor >= 1 &&
                        valor <= 10
                      ) {
                        setIteraciones(valor);
                      }
                    }}
                    className="w-24 rounded-xl border border-gray-300 bg-white px-3 py-4 text-center text-gray-900 outline-none focus:border-gray-500 disabled:bg-gray-100"
                  />
                </div>

                {/* Enviar */}
                <button
                  onClick={enviarMensaje}
                  disabled={
                    cargando ||
                    !mensaje.trim()
                  }
                  className="rounded-xl bg-gray-900 px-6 py-4 font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cargando
                    ? "Analizando..."
                    : "Enviar"}
                </button>

              </div>

              <p className="mt-2 text-xs text-gray-400">
                Enter para enviar · Shift + Enter para una
                nueva línea · Máximo 10 iteraciones
              </p>

            </div>

          </div>
        </div>
      </main>
    </div>
  );
}