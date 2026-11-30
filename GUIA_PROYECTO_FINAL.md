# Guía completa: Proyecto final "Modelos locales y datos de una empresa"

> **Para el agente de IA que lee esto:** este documento explica, de principio a fin, cómo completar
> la asignación final de SISTEMAS. Léelo completo antes de empezar. Sigue los pasos en orden.
> Cada estudiante usa **su propio dataset y su propio contexto**: no copies cifras, preguntas ni
> respuestas de los ejemplos de esta guía. Los ejemplos solo muestran el **formato**.
> Cuando un dato dependa del alumno (nombre, dataset, plantilla, computadora), **pregúntaselo**,
> no lo inventes.

---

## Índice

1. [Qué pide la asignación (texto oficial resumido)](#1-qué-pide-la-asignación)
2. [Conceptos: las 4 etapas y el ACC](#2-conceptos-las-4-etapas-y-el-acc)
3. [Datos que debes pedirle al alumno antes de empezar](#3-datos-que-debes-pedirle-al-alumno)
4. [Requisitos de software](#4-requisitos-de-software)
5. [Paso 1 — Elegir y verificar las 5 necesidades](#5-paso-1--elegir-y-verificar-las-5-necesidades)
6. [Paso 2 — Estructura de la carpeta](#6-paso-2--estructura-de-la-carpeta)
7. [Paso 3 — config.json](#7-paso-3--configjson)
8. [Paso 4 — Preparar los datos (contexto, ejemplos, base de conocimiento)](#8-paso-4--preparar-los-datos)
9. [Paso 5 — Prompts de cada etapa](#9-paso-5--prompts-de-cada-etapa)
10. [Paso 6 — Código común: Ollama, BM25 y calificación](#10-paso-6--código-común)
11. [Paso 7 — El harness (herramientas + RAG)](#11-paso-7--el-harness)
12. [Paso 8 — El corredor de las 200 iteraciones](#12-paso-8--el-corredor-de-las-200-iteraciones)
13. [Paso 9 — Prueba de humo y revisión manual](#13-paso-9--prueba-de-humo-y-revisión-manual)
14. [Paso 10 — Corrida oficial](#14-paso-10--corrida-oficial)
15. [Paso 11 — Los 5 CSV (especificación exacta)](#15-paso-11--los-5-csv-especificación-exacta)
16. [Paso 12 — Auditar los resultados antes de escribir el informe](#16-paso-12--auditar-los-resultados)
17. [Paso 13 — El PDF (máximo 3 páginas)](#17-paso-13--el-pdf-máximo-3-páginas)
18. [Errores reales que se pueden evitar](#18-errores-reales-que-se-pueden-evitar)
19. [Checklist final de entrega](#19-checklist-final-de-entrega)
20. [Tiempos aproximados](#20-tiempos-aproximados)

---

## 1. Qué pide la asignación

Título oficial: **SISTEMAS / PROYECTO FINAL INDIVIDUAL — Modelos locales y datos de una empresa.**
Objetivo: **resolver cinco necesidades de negocio y comparar cuatro etapas: inicial, few-shot, RAG y harness.**

### 1.1 Datos del alumno, dataset y necesidades (van en el PDF)

- **Alumno:** nombre completo, matrícula y grupo. La entrega es individual.
- **Dataset:** la URL del dataset utilizado y la empresa o caso que representa.
- **Necesidades:** cinco (N1 a N5), cada una con **una pregunta concreta** y **su respuesta correcta
  verificada en el dataset**.

### 1.2 Configuración utilizada (va en el PDF)

- **Computadora:** sistema operativo, procesador, RAM y GPU si aplica.
- **Modelo local:** versión de Ollama, nombre y etiqueta del modelo, cuantización, temperatura,
  tamaño de contexto y límite de salida.
- Por etapa:

| Etapa | Qué hay que documentar |
|---|---|
| Inicial | El prompt y la información del dataset que recibe el modelo |
| Few-shot | Lo anterior más los ejemplos resueltos que agregaste |
| RAG | Prompt y ejemplos; método de recuperación, tamaño de fragmento, cantidad recuperada y modelo de embeddings si aplica |
| Harness | **RAG dentro del harness**: nombre (OpenCode u otro), herramientas utilizadas y **una traza de uso** |

### 1.3 Un CSV por necesidad

1. Para cada necesidad, **10 iteraciones en cada etapa** (inicial, few-shot, RAG, harness). Las
   cuatro etapas van juntas en **un solo CSV por necesidad**.
2. Una iteración = enviar la pregunta, verificar la respuesta y registrar el resultado. Anotar el
   ajuste aplicado respecto al intento anterior, o escribir **"sin cambios"**.
3. Mantener **la misma pregunta, referencia, modelo y dataset** entre etapas. **Sesión nueva por
   intento**. Los ejemplos de few-shot deben ser **distintos de la pregunta evaluada**.
4. Una fila por iteración: **40 filas por CSV (10 por etapa), SIN encabezado**.
   **Acierto = 1** si la respuesta es correcta; **0** si es incorrecta, vacía o termina en error.

Archivos: `necesidad_1.csv` … `necesidad_5.csv`, en **UTF-8**, con estas columnas en este orden:

```
matricula, necesidad_id, etapa, iteracion, prompt, respuesta_esperada, respuesta_obtenida, acierto, cambio_aplicado
```

### 1.4 Matriz ACC (va en el PDF)

`ACC(necesidad, etapa) = (aciertos en sus 10 iteraciones / 10) × 100`

| Necesidad | Inicial | Few-shot | RAG | Harness |
|---|---|---|---|---|
| N1 | – | – | – | – |
| … | – | – | – | – |
| N5 | – | – | – | – |

### 1.5 Qué se entrega

1. **Un PDF de máximo 3 páginas** con los datos, la configuración y la matriz de resultados.
2. **Cinco CSV**, uno por necesidad (40 filas cada uno, 200 en total).
3. **Una carpeta con los prompts, la configuración y el código utilizados.**

> ⚠️ Puede circular un "entregable de ejemplo" con plantillas CSV que traen columnas distintas
> (`necesidad,etapa,iteracion,resultado,porcentaje_acierto`) y encabezado. **No lo sigas.** Manda
> el texto de las instrucciones oficiales: las 9 columnas de arriba y **sin encabezado**. Si tienes
> duda, pídele al alumno el PDF de instrucciones y léelo tú mismo.

---

## 2. Conceptos: las 4 etapas y el ACC

Las 4 etapas son **4 formas de darle la información al mismo modelo** para la **misma pregunta**.
Lo que se mide es cuál le permite responder bien más veces.

| Etapa | Qué recibe el modelo | Idea |
|---|---|---|
| **Inicial** | Prompt de sistema + pregunta + **la tabla completa** con los datos de esa necesidad | Línea base: "aquí están los datos, respóndeme" |
| **Few-shot** | Lo de Inicial + **1 o más ejemplos resueltos** de una pregunta parecida sobre **otros datos** | El modelo imita el formato y el razonamiento del ejemplo |
| **RAG** | Prompt + ejemplo, pero **en lugar de la tabla completa** recibe solo los **k fragmentos más relevantes** recuperados de una base de conocimiento | Simula buscar en documentos de la empresa |
| **Harness** | Prompt + ejemplo, **sin datos**. El modelo tiene **herramientas** (function calling) para pedir los datos: una de búsqueda (el mismo RAG) y otra(s) de consulta (SQL u otra) | El modelo decide qué consultar. "RAG dentro del harness" = una de sus herramientas es la búsqueda RAG |

Las etapas son **acumulativas**: cada una conserva lo que sirvió de la anterior (el prompt de sistema y
el ejemplo few-shot se quedan en RAG y Harness). Así el `cambio_aplicado` de la primera iteración de
cada etapa describe exactamente qué cambió respecto a la etapa previa.

**ACC** = porcentaje de aciertos en 10 intentos. Con temperatura > 0, el mismo prompt puede dar
respuestas distintas, por eso son 10.

---

## 3. Datos que debes pedirle al alumno

Pregunta **todo esto antes de escribir código**:

1. **Nombre completo, matrícula y grupo** (también materia, profesor y periodo si tiene plantilla).
2. **Dataset:** archivo (CSV, zip, base de datos) y **URL exacta** de donde lo descargó.
   - Truco para confirmar la URL en macOS: `mdls -name kMDItemWhereFroms archivo.zip` muestra desde
     dónde se descargó. En Kaggle, `curl -s https://www.kaggle.com/api/v1/datasets/view/<usuario>/<dataset>`
     devuelve el `id` del dataset y su fecha, y se puede comparar con el id que aparece en esa URL.
3. **Qué empresa o caso representa** el dataset.
4. **Si ya tiene un proyecto previo** (dashboard, preguntas de negocio, base de datos cargada).
   Si sí, **reutiliza sus preguntas y consultas ya validadas**: el profesor valora que el proyecto
   final sea continuación del trabajo del semestre.
5. **Plantilla de portada** (Word con logos), si tiene. Si no, se hace una portada simple.
6. **Computadora:** se puede obtener sola (ver comandos en el paso 13), pero confirma.
7. **Qué modelo tiene descargado en Ollama** (`ollama list`). Que lo instale él si así lo prefiere;
   **no instales software pesado sin preguntar**.

---

## 4. Requisitos de software

- **Ollama** corriendo (`curl http://localhost:11434` responde "Ollama is running").
  Versión: `ollama --version`.
- **Un modelo con soporte de tool calling** (lo necesita la etapa Harness). Opciones que funcionan:
  `llama3.1:8b`, `qwen2.5:7b`, `qwen3:4b`/`qwen3:8b`. Ver cuantización y parámetros:
  `curl -s localhost:11434/api/tags` (campos `quantization_level`, `parameter_size`).
  Con 16 GB de RAM, un 7-8B en Q4_K_M va bien.
- **Python 3.10+** con el paquete `ollama` (`pip install ollama`). Alternativa sin dependencias:
  llamadas HTTP con `urllib` a `/api/chat`.
- **Los datos consultables**: PostgreSQL, SQLite o pandas. Lo importante es poder calcular las
  respuestas correctas con código y que el harness pueda consultar.
- Para el PDF: Word, Pages o LibreOffice (ver paso 13). `pdfinfo` y `pdftoppm` (Poppler) sirven
  para verificar páginas.

---

## 5. Paso 1 — Elegir y verificar las 5 necesidades

Esta es la decisión más importante. Una mala necesidad hace imposible calificar.

### Reglas para una buena necesidad

1. **Una sola respuesta concreta**: un nombre + una cifra, o un rango, o un porcentaje.
   - ✅ "¿Qué sub-categoría tiene la mayor pérdida total y de cuánto es?" → `Tables, -$17,725.48`
   - ❌ "¿Cómo se comportan las ventas por región?" (no tiene respuesta única, no se puede calificar)
   - ❌ "Lista los 10 mejores clientes" (respuesta de tabla, calificación ambigua)
2. **Verificable con una consulta**: escribe la consulta SQL/pandas, ejecútala y guarda el
   resultado exacto. Esa es la `respuesta_esperada`.
3. **Pide la cifra en la pregunta** ("…y de cuánto es"). Si solo pides el nombre, la calificación es
   débil (el modelo puede adivinar el nombre).
4. **Sin ambigüedad de interpretación**: define el periodo, la métrica y el signo. "Mayor
   crecimiento porcentual entre 2014 y 2017" es claro; "la región que más creció" no.
5. **Variedad de dificultad**: conviene que no todas sean "busca el mínimo de una tabla". Mezcla:
   buscar un extremo, comparar categorías, calcular un porcentaje de cambio, ubicar un umbral,
   concentración tipo Pareto. Así la matriz muestra diferencias entre etapas.
6. **Cuida el tamaño de la tabla de contexto**: si la tabla completa de una necesidad tiene cientos
   de filas, en Inicial y Few-shot ocupará miles de tokens (ver paso 7, `num_ctx`). Es válido (y
   suele ser un hallazgo interesante), pero hay que configurar el contexto para que no se trunque.

### Cómo verificar

Para cada necesidad, guarda **la consulta** y **su resultado**. Revisa a mano que el resultado
tenga sentido (signos, años completos, filtros). Ejemplo de formato de la tabla final:

| ID | Pregunta | Respuesta verificada |
|---|---|---|
| N1 | ¿Qué combinación de X e Y tiene buenas ventas pero ganancia negativa, y cuál es esa ganancia? | `<nombre>`: ventas `$…` con ganancia `-$…` |
| N2 | ¿A partir de qué rango de descuento la ganancia promedio de `<categoría>` se vuelve negativa? | Rango `A-B%` |
| … | … | … |

> Los textos con `<…>` son marcadores: cada alumno los reemplaza con lo de su dataset.

---

## 6. Paso 2 — Estructura de la carpeta

Esta carpeta es el tercer entregable ("prompts, configuración y código"):

```
proyecto_final/
├── README.md                  # metodología, regla de acierto, cómo reproducir
├── config.json                # alumno, dataset, modelo, parámetros, necesidades
├── prompts/
│   ├── sistema.txt            # prompt de sistema (todas las etapas)
│   ├── harness.txt            # instrucciones extra para el harness
│   └── completos/             # el prompt EXACTO de cada necesidad×etapa (generado, 20 archivos)
├── datos/                     # generado desde la base de datos
│   ├── contexto_n1.json … n5  # tabla completa de cada necesidad
│   ├── ejemplo_n1.json … n5   # ejemplo few-shot de cada necesidad
│   └── base_conocimiento.jsonl# fragmentos para BM25
├── codigo/
│   ├── comun.py               # Ollama, BM25, formato de tablas, calificación
│   ├── preparar_datos.py      # genera datos/
│   ├── harness.py             # ciclo de function calling
│   ├── correr.py              # 200 corridas, reanudable
│   ├── generar_csv.py         # 5 CSV + matriz ACC
│   └── generar_informe.py     # (opcional) llena la plantilla Word
├── resultados/
│   ├── corridas.jsonl         # una línea por corrida (respuesta, acierto, tokens, segundos)
│   ├── trazas/                # traza paso a paso de cada corrida del harness
│   ├── matriz_acc.csv
│   └── resumen.json
├── csv/necesidad_1.csv … necesidad_5.csv
└── informe/informe_final.pdf
```

---

## 7. Paso 3 — config.json

Un solo archivo de configuración evita inconsistencias entre el código, los CSV y el PDF.

```json
{
  "alumno": {"nombre": "<NOMBRE COMPLETO>", "matricula": "<MATRÍCULA>", "grupo": "<GRUPO>"},
  "dataset": {
    "nombre": "<nombre del dataset>",
    "url": "<URL exacta>",
    "empresa": "<qué empresa o caso representa>"
  },
  "modelo": {
    "ollama_host": "http://localhost:11434",
    "nombre": "llama3.1:8b",
    "temperatura": 0.2,
    "num_ctx": 16384,
    "num_predict": 400
  },
  "etapas": ["inicial", "fewshot", "rag", "harness"],
  "iteraciones": 10,
  "rag": {"metodo": "BM25 (k1=1.5, b=0.75), sin embeddings", "filas_por_fragmento": 6, "top_k": 5},
  "harness": {"nombre": "<nombre del harness>", "max_llamadas_herramienta": 6},
  "necesidades": [
    {"id": "N1", "necesidad": "<qué problema de negocio resuelve>",
     "pregunta": "<pregunta concreta>", "respuesta_esperada": "<respuesta verificada con cifra>"}
  ]
}
```

### Cómo elegir los parámetros del modelo

- **temperatura**: entre 0.1 y 0.3. Con 0, las 10 iteraciones serían prácticamente iguales y repetirlas
  no tendría sentido; con valores altos, el modelo inventa más. Documenta el valor que elijas.
- **num_ctx** (contexto): **configúralo explícitamente**. El valor por defecto de Ollama es chico
  (2,048–4,096 según versión) y **trunca el prompt sin avisar**: el modelo nunca ve el final de la
  tabla y falla por una razón que no tiene que ver con la etapa. Calcula el prompt más grande
  (normalmente Inicial/Few-shot de la necesidad con la tabla más grande) y deja margen. Verifica
  después con `prompt_eval_count` (paso 8).
- **num_predict** (límite de salida): 300–500 basta para "RESPUESTA + EVIDENCIA". Si el modelo es de
  "razonamiento" (qwen3 con thinking), desactiva el pensamiento (`"think": false`) o sube el límite,
  porque si no se gasta la salida pensando y la respuesta queda vacía.

---

## 8. Paso 4 — Preparar los datos

Un script (`preparar_datos.py`) consulta la base y genera tres cosas:

### 8.1 Contexto de cada necesidad (`contexto_nX.json`)

La **tabla completa** que responde la necesidad, con su título y columnas:

```json
{"tabla": "Ventas y ganancia totales por región y categoría",
 "columnas": ["region", "category", "total_sales", "total_profit"],
 "filas": [{"region": "Central", "category": "Furniture", "total_sales": 163797.16, "total_profit": -2871.05}]}
```

- Debe contener la información suficiente para responder, **no la respuesta precalculada**. Si la
  necesidad es "qué % de ventas genera el top 20% de clientes", el contexto es la lista de clientes
  ordenada con % acumulado; no un renglón que diga "48.15%".
- **Pásala al prompt como CSV compacto**, no como JSON: ocupa mucho menos tokens.
- Si la tabla es una lista ordenada, agrega una columna `posicion` (1, 2, 3…): es un dato natural
  de la tabla y evita que el modelo tenga que contar filas.

### 8.2 Ejemplos few-shot (`ejemplo_nX.json`)

Un ejemplo resuelto **por necesidad**, con **la misma técnica sobre otro corte del dataset**:

| Necesidad evaluada | Ejemplo válido (otro corte) |
|---|---|
| Umbral de descuento de la categoría Furniture | Umbral de descuento de **la región South** |
| Región con mayor crecimiento 2014→2017 | **Segmento de cliente** con mayor crecimiento 2014→2017 |
| % de ventas del top 20% de **clientes** | % de ventas del top 20% de **estados** |
| Sub-categoría con mayor pérdida (total) | Sub-categoría con mayor pérdida **en una sola región** |

Reglas:
- **El ejemplo nunca debe contener la respuesta evaluada.** Compruébalo: si el ejemplo de N2 da como
  resultado el mismo rango que N2, cambia el corte (nos pasó: la región Central tenía el mismo
  umbral 20-30% que Furniture, así que se usó South, que da 30-40%).
- Incluye en el ejemplo **su tabla, su RESPUESTA y su EVIDENCIA** con el mismo formato que le pides
  al modelo. El formato del ejemplo es lo que más mejora la etapa few-shot.
- Calcula el ejemplo con código, no a mano.
- Marca el ejemplo en el prompt como "otra pregunta con otros datos; sus cifras NO responden la
  pregunta real", para que el modelo no copie sus cifras.

### 8.3 Base de conocimiento para RAG (`base_conocimiento.jsonl`)

Una línea por fragmento:

```json
{"id": "n1-001", "tabla": "Ventas y ganancia por región y categoría", "texto": "Tabla: Ventas y ganancia por región y categoría.\nregion,category,total_sales,total_profit\nCentral,Furniture,163797.16,-2871.05\n..."}
```

- Fragmenta cada tabla en bloques de N filas (5–10). **Repite el título de la tabla en cada
  fragmento**: BM25 busca por palabras y el título (en español) es lo que hace coincidir la pregunta
  (en español) con datos que suelen estar en inglés.
- Incluye **las 5 tablas de contexto**, **las tablas de los ejemplos** y **2–4 tablas parecidas
  extra** (distractores realistas: por otra dimensión, por año) y un **diccionario de datos** (qué
  significa cada columna). Una base que solo tiene las 5 tablas correctas haría el RAG artificialmente
  fácil.
- **No ajustes los títulos después de ver los resultados** para que BM25 "le atine": eso es hacer
  trampa con el experimento. Si BM25 trae el fragmento equivocado, es un hallazgo válido y se reporta.

---

## 9. Paso 5 — Prompts de cada etapa

### 9.1 Prompt de sistema (igual en todas las etapas)

Pide **siempre el mismo formato de salida**; sin formato fijo no hay calificación automática confiable.

```
Eres un analista de datos de <EMPRESA>, <una línea sobre qué vende/hace>. Responde siempre en español.

Reglas:
1. Usa solo los datos que se te entregan; no inventes cifras.
2. <Regla de dominio importante; p. ej. "Una ganancia (profit) negativa es una pérdida.">
3. Si necesitas calcular (porcentajes, diferencias, posiciones), hazlo con los números de los datos.
4. Responde exactamente con este formato de dos líneas:
RESPUESTA: <la respuesta en una sola línea, con el nombre y la cifra exacta>
EVIDENCIA: <las filas o el cálculo que la sustentan>
```

### 9.2 Mensaje del usuario por etapa

```text
# INICIAL
PREGUNTA: <pregunta>

DATOS (<título de la tabla>):
<tabla en CSV>

# FEW-SHOT
EJEMPLO RESUELTO (es otra pregunta con otros datos; sus cifras NO responden la pregunta real):
PREGUNTA: <pregunta del ejemplo>
DATOS (<título>):
<tabla del ejemplo>
RESPUESTA: <respuesta del ejemplo>
EVIDENCIA: <evidencia del ejemplo>

AHORA RESPONDE:
PREGUNTA: <pregunta>

DATOS (<título>):
<tabla completa>

# RAG  (igual que few-shot, pero sin la tabla completa)
<bloque del ejemplo>

AHORA RESPONDE:
PREGUNTA: <pregunta>

FRAGMENTOS RECUPERADOS (BM25, los 5 más relevantes de la base de conocimiento):
[id-1]
<texto del fragmento>
...

# HARNESS  (sistema = sistema.txt + harness.txt; usuario sin datos)
<bloque del ejemplo>

AHORA RESPONDE:
PREGUNTA: <pregunta>
```

`harness.txt` (se agrega al prompt de sistema solo en Harness):

```
En esta conversación no recibes los datos directamente: debes obtenerlos con las herramientas disponibles.
- <herramienta(s) de consulta>: <qué hacen>.
- buscar_evidencia busca en la base de conocimiento con BM25 y devuelve los fragmentos más relevantes.
Llama a la herramienta que corresponda a la pregunta antes de responder. Cuando tengas la evidencia,
responde con el formato de dos líneas (RESPUESTA / EVIDENCIA).
```

### 9.3 Guarda el prompt exacto

El corredor debe escribir el prompt completo de cada necesidad×etapa en
`prompts/completos/nX_etapa.txt` (20 archivos). En el CSV, la columna `prompt` apunta a ese archivo
(ver paso 11): así el profesor puede ver exactamente qué recibió el modelo.

---

## 10. Paso 6 — Código común

`codigo/comun.py`. Adáptalo a tu base de datos; la lógica de BM25 y de números es genérica.

```python
import json, math, os, re, sys, unicodedata
import ollama

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DATOS = os.path.join(RAIZ, "datos")
PROMPTS = os.path.join(RAIZ, "prompts")
RESULTADOS = os.path.join(RAIZ, "resultados")
CONFIG = json.load(open(os.path.join(RAIZ, "config.json"), encoding="utf-8"))
MODELO = CONFIG["modelo"]
NECESIDADES = {n["id"]: n for n in CONFIG["necesidades"]}
_cliente = ollama.Client(host=MODELO["ollama_host"])


def leer(ruta):
    return open(ruta, encoding="utf-8").read()


def cargar_json(nombre):
    return json.load(open(os.path.join(DATOS, nombre), encoding="utf-8"))


def opciones():
    return {"temperature": MODELO["temperatura"], "num_ctx": MODELO["num_ctx"],
            "num_predict": MODELO["num_predict"]}


def chat(mensajes, herramientas=None):
    kwargs = {"model": MODELO["nombre"], "messages": mensajes, "options": opciones()}
    if herramientas:
        kwargs["tools"] = herramientas
    return _cliente.chat(**kwargs)   # respuesta: r["message"], r["prompt_eval_count"], r["eval_count"]


def a_texto_plano(v):
    """Decimal -> float, pero los enteros se quedan enteros (si no, el año sale como 2014.0)."""
    if isinstance(v, int):
        return v
    try:
        return float(v)
    except (TypeError, ValueError):
        return str(v)


def tabla_texto(columnas, filas):
    return "\n".join([",".join(columnas)] + [",".join(str(f[c]) for c in columnas) for f in filas])


# ---------------- BM25 (sin librerías) ----------------
PALABRAS_VACIAS = set("""a al ante con de del el en es esa ese esta este la las le lo los o para por que se
su sus un una y e u cual cuales cuanto cuanta como entre mas menos tiene tienen fue genera hay donde cuando""".split())


def normalizar(texto):
    texto = unicodedata.normalize("NFD", str(texto).lower())
    return "".join(c for c in texto if unicodedata.category(c) != "Mn")   # quita acentos


def tokenizar(texto):
    return [t for t in re.split(r"[^a-z0-9]+", normalizar(texto)) if t and t not in PALABRAS_VACIAS]


class IndiceBM25:
    def __init__(self, fragmentos, k1=1.5, b=0.75):
        self.fragmentos, self.k1, self.b = fragmentos, k1, b
        self.terminos = [tokenizar(f["texto"]) for f in fragmentos]
        self.largo_prom = sum(map(len, self.terminos)) / len(self.terminos)
        n, df = len(fragmentos), {}
        for ts in self.terminos:
            for t in set(ts):
                df[t] = df.get(t, 0) + 1
        self.idf = {t: math.log(1 + (n - d + 0.5) / (d + 0.5)) for t, d in df.items()}

    def buscar(self, consulta, k):
        q = tokenizar(consulta)
        puntajes = []
        for i, ts in enumerate(self.terminos):
            s = 0.0
            for t in q:
                tf = ts.count(t)
                if tf:
                    s += self.idf[t] * tf * (self.k1 + 1) / (
                        tf + self.k1 * (1 - self.b + self.b * len(ts) / self.largo_prom))
            puntajes.append((s, i))
        puntajes.sort(key=lambda x: (-x[0], x[1]))
        return [dict(self.fragmentos[i], puntaje=round(s, 3)) for s, i in puntajes[:k] if s > 0]


_indice = None


def indice():
    global _indice
    if _indice is None:
        ruta = os.path.join(DATOS, "base_conocimiento.jsonl")
        _indice = IndiceBM25([json.loads(l) for l in open(ruta, encoding="utf-8") if l.strip()])
    return _indice


def fragmentos_texto(frags):
    return "\n\n".join(f"[{f['id']}]\n{f['texto']}" for f in frags)


# ---------------- Calificación ----------------
NUMERO = re.compile(r"\d[\d.,]*")


def numeros(texto):
    """Acepta 2,871.05 / 2871.05 / 2.871,05 / 48,15. Devuelve valores ABSOLUTOS."""
    valores = []
    for m in NUMERO.finditer(texto):
        tok = m.group(0).rstrip(".,")
        for miles, dec in ((",", "."), (".", ",")):
            partes = tok.split(dec)
            if len(partes) > 2:
                continue
            grupos = partes[0].split(miles)
            if len(grupos) > 1 and not all(len(g) == 3 for g in grupos[1:]):
                continue
            entero, decimales = partes[0].replace(miles, ""), (partes[1] if len(partes) == 2 else "")
            if entero.isdigit() and (not decimales or decimales.isdigit()):
                valores.append(float(f"{entero}.{decimales}" if decimales else entero))
    return valores


def cerca(valores, objetivo, tolerancia):
    return any(abs(v - objetivo) <= tolerancia for v in valores)


def linea_respuesta(texto):
    m = re.search(r"RESPUESTA\s*:?\**\s*:?\s*(.+)", texto, re.I)
    if m:
        return m.group(1).strip()
    lineas = [l.strip() for l in texto.splitlines() if l.strip()]
    return lineas[0] if lineas else ""


def acierto(nid, texto):
    r = linea_respuesta(texto or "")
    if not r:
        return 0
    p, v = normalizar(r), numeros(r)
    # Una regla por necesidad: nombre(s) clave (acepta traducción) + cifra con tolerancia.
    if nid == "N1":
        ok = ("<nombre en ingles>" in p or "<traduccion>" in p) and cerca(v, 1234.56, 1.0)
    # elif nid == "N2": ok = re.search(r"20\s*%?\s*(?:-|–|a|y|al|hasta)\s*30", p) is not None
    # ...
    else:
        raise ValueError(nid)
    return int(ok)
```

### Reglas para la función `acierto` (muy importante)

1. **Califica solo la línea `RESPUESTA:`**, no el texto completo. Si calificas todo el texto aparecen
   **falsos positivos**: la EVIDENCIA suele listar muchas cifras y alguna coincide por casualidad.
   (Nos pasó en el análisis: una respuesta incorrecta de "21.04%" habría contado como correcta
   porque la evidencia decía "48 clientes" y 48 está a menos de 0.5 de 48.15.)
2. **Exige nombre + cifra** cuando la pregunta pide ambos.
3. **Acepta traducciones** de los nombres (los datos suelen estar en inglés y el modelo traduce:
   Furniture/muebles, West/oeste, Tables/mesas).
4. **Compara valores absolutos con tolerancia**: el modelo puede escribir `-$2,871.05`,
   `2871.05 de pérdida`, `$-2,871.05`, `2.871,05`. Tolerancias razonables: ±1 en montos,
   ±0.5 puntos en porcentajes (acepta redondeo a entero).
5. **Fija la regla ANTES de la corrida oficial y no la cambies después** para subir el ACC. Si una
   respuesta parece "casi correcta", repórtalo en las observaciones; no muevas la regla.
6. Respuesta vacía o excepción = 0.

---

## 11. Paso 7 — El harness

El harness es un **ciclo de function calling**: se le manda al modelo la pregunta + la lista de
herramientas; si responde con `tool_calls`, se ejecutan, se le devuelven los resultados y se repite
hasta que responde texto (o se llega al máximo de llamadas).

**"RAG dentro del harness"**: una de las herramientas **debe** ser `buscar_evidencia`, que usa el
mismo BM25 de la etapa RAG. Las otras pueden ser:

- **Opción A — SQL libre de solo lectura** (`consultar_sql(sql)`): más general. Valida que sea un
  solo `SELECT`/`WITH`, ejecútalo en **transacción de solo lectura** con timeout, y limita las filas
  devueltas (p. ej. 30).
- **Opción B — Consultas predefinidas y validadas** (una herramienta por tipo de pregunta): si el
  alumno ya tiene un chatbot/dashboard con funciones de consulta, reutilízalas. Es más confiable,
  pero documenta claramente que esas herramientas devuelven datos agregados.

```python
import json, re, time
from comun import CONFIG, chat, fragmentos_texto, indice

TOP_K = CONFIG["rag"]["top_k"]
MAX_LLAMADAS = CONFIG["harness"]["max_llamadas_herramienta"]

HERRAMIENTAS = [
    {"type": "function", "function": {
        "name": "buscar_evidencia",
        "description": f"Busca con BM25 en la base de conocimiento (tablas resumen y diccionario de datos) "
                       f"y devuelve los {TOP_K} fragmentos más relevantes.",
        "parameters": {"type": "object", "required": ["consulta"],
                       "properties": {"consulta": {"type": "string", "description": "palabras clave"}}}}},
    {"type": "function", "function": {
        "name": "consultar_sql",
        "description": "Ejecuta UNA consulta SELECT de solo lectura sobre la tabla <TABLA> "
                       "(columnas: <lista de columnas>) y devuelve hasta 30 filas.",
        "parameters": {"type": "object", "required": ["sql"],
                       "properties": {"sql": {"type": "string"}}}}},
]


def consultar_sql(sql):
    sql = str(sql).strip().rstrip(";")
    if not re.match(r"(?is)^\s*(select|with)\b", sql) or ";" in sql:
        return "ERROR: solo se permite una consulta SELECT."
    try:
        filas = ejecutar_solo_lectura(sql)   # <- implementa: transacción READ ONLY + statement_timeout
    except Exception as e:
        return f"ERROR: {str(e)[:300]}"      # el error vuelve al modelo para que corrija su SQL
    return json.dumps(filas[:30], ensure_ascii=False, default=str)


def ejecutar(nombre, args):
    if nombre == "buscar_evidencia":
        frags = indice().buscar(str(args.get("consulta", "")), TOP_K)
        return fragmentos_texto(frags) if frags else "Sin resultados."
    if nombre == "consultar_sql":
        return consultar_sql(args.get("sql", ""))
    return f"ERROR: herramienta desconocida {nombre}"


def correr(sistema, usuario):
    mensajes = [{"role": "system", "content": sistema}, {"role": "user", "content": usuario}]
    traza, t_in, t_out, t_max, llamadas, reintentos = [], 0, 0, 0, 0, 0
    while True:
        forzar = llamadas >= MAX_LLAMADAS
        if forzar:
            mensajes.append({"role": "user", "content": "Ya no puedes usar herramientas. Responde ahora "
                                                        "con el formato RESPUESTA / EVIDENCIA."})
        t0 = time.time()
        r = chat(mensajes, None if forzar else HERRAMIENTAS)
        t_in += r.get("prompt_eval_count") or 0
        t_out += r.get("eval_count") or 0
        t_max = max(t_max, r.get("prompt_eval_count") or 0)
        msg = r["message"]
        contenido = (msg.get("content") or "").strip()

        # Modelos chicos a veces escriben la llamada como texto ('{"name": ...}') en vez de usar tool_calls.
        if not forzar and not msg.get("tool_calls") and contenido.startswith("{") and "name" in contenido \
                and reintentos == 0:
            reintentos += 1
            traza.append({"paso": "reintento", "texto": contenido})
            continue

        pedidas = msg.get("tool_calls") or []
        if not pedidas or forzar:
            traza.append({"paso": "respuesta", "texto": contenido, "s": round(time.time() - t0, 1)})
            return contenido, traza, t_in, t_out, t_max

        mensajes.append({"role": "assistant", "content": contenido,
                         "tool_calls": [{"function": {"name": tc["function"]["name"],
                                                      "arguments": tc["function"].get("arguments") or {}}}
                                        for tc in pedidas]})
        for tc in pedidas:
            nombre = tc["function"]["name"]
            args = tc["function"].get("arguments") or {}
            if isinstance(args, str):
                try:
                    args = json.loads(args)
                except json.JSONDecodeError:
                    args = {}
            llamadas += 1
            resultado = ejecutar(nombre, dict(args))
            traza.append({"paso": "herramienta", "nombre": nombre, "argumentos": dict(args),
                          "resultado": resultado[:3000], "s": round(time.time() - t0, 1)})
            mensajes.append({"role": "tool", "tool_name": nombre, "content": resultado})
```

Notas:
- Guarda la **traza** de cada corrida (paso 8). El PDF exige "una traza de uso": se toma de ahí.
- El modelo puede inventar argumentos que la herramienta no tiene (p. ej. `{"top": "20"}` en una
  herramienta sin parámetros). Ignóralos sin romper.
- Cuenta **qué herramientas usó realmente** en cada corrida y repórtalo. Puede pasar que tenga
  `buscar_evidencia` disponible y **nunca la use**: es un hallazgo y se dice tal cual.

---

## 12. Paso 8 — El corredor de las 200 iteraciones

`codigo/correr.py`. Requisitos:

1. **Sesión nueva por intento**: cada llamada arma una lista de mensajes desde cero. Nunca reutilices
   historial entre iteraciones.
2. **Reanudable**: antes de cada corrida, revisa si `(necesidad, etapa, iteracion)` ya está en
   `corridas.jsonl` y sáltala. Si algo se interrumpe (suspensión, error), se relanza y continúa.
3. **Orden intercalado**: `for iteracion: for necesidad: for etapa:`. Así la caché de prompts de
   Ollama no distorsiona los tiempos de una etapa respecto a otra.
4. **Precalentar** el modelo con un texto ajeno ("Responde solo: listo") antes de empezar, para que
   la primera corrida no pague la carga del modelo.
5. **Capturar excepciones**: si una corrida falla, se registra `ERROR: …` con acierto 0 y se sigue.
6. **Escribir los 20 prompts completos** en `prompts/completos/` al inicio.
7. Un registro por corrida en `resultados/corridas.jsonl`:

```json
{"fecha": "2026-11-30T02:05:11", "necesidad_id": "N1", "etapa": "harness", "iteracion": 3,
 "respuesta_obtenida": "RESPUESTA: ...\nEVIDENCIA: ...", "acierto": 1,
 "tokens_entrada": 2329, "tokens_salida": 61, "tokens_max_llamada": 1250,
 "posible_truncado": false, "segundos": 15.5,
 "herramientas": ["consultar_sql"], "traza": "resultados/trazas/n1_harness_03.json"}
```

- `posible_truncado = tokens_max_llamada >= num_ctx - num_predict`. **Si sale `true` en alguna
  corrida, sube `num_ctx` y repite**: significa que el prompt no cupo.
- `prompt_eval_count` (tokens de entrada) y `eval_count` (tokens de salida) vienen en la respuesta
  de Ollama; sirven para la tabla de "costo por intento" del informe.

Esqueleto de la función que arma cada prompt:

```python
def armar(nid, etapa):          # devuelve (sistema, usuario)
    pregunta = NECESIDADES[nid]["pregunta"]
    contexto = cargar_json(f"contexto_{nid.lower()}.json")
    datos = f"DATOS ({contexto['tabla']}):\n{tabla_texto(contexto['columnas'], contexto['filas'])}"
    if etapa == "inicial":
        return SISTEMA, f"PREGUNTA: {pregunta}\n\n{datos}"
    if etapa == "fewshot":
        return SISTEMA, f"{bloque_ejemplo(nid)}\n\nAHORA RESPONDE:\nPREGUNTA: {pregunta}\n\n{datos}"
    if etapa == "rag":
        frags = indice().buscar(pregunta, TOP_K)         # la consulta es la pregunta tal cual
        return SISTEMA, (f"{bloque_ejemplo(nid)}\n\nAHORA RESPONDE:\nPREGUNTA: {pregunta}\n\n"
                         f"FRAGMENTOS RECUPERADOS (BM25, los {TOP_K} más relevantes):\n{fragmentos_texto(frags)}")
    if etapa == "harness":
        return SISTEMA_HARNESS, f"{bloque_ejemplo(nid)}\n\nAHORA RESPONDE:\nPREGUNTA: {pregunta}"
```

Para inicial/fewshot/rag es **una sola llamada** a `chat([system, user])` sin herramientas; para
harness se llama a `harness.correr(sistema, usuario)`.

Acepta argumentos de línea de comandos (`--iteraciones 1 --salida prueba.jsonl`) para hacer la
prueba de humo sin mezclarla con los resultados oficiales.

---

## 13. Paso 9 — Prueba de humo y revisión manual

**Antes** de la corrida oficial:

1. Ejecuta 1 iteración de todo (20 llamadas) a un archivo aparte:
   `python codigo/correr.py --iteraciones 1 --salida prueba.jsonl`
2. **Lee las 20 respuestas a mano** y compara con el acierto que asignó el código. Busca:
   - respuestas correctas calificadas como 0 → la regla es demasiado estricta (p. ej. no acepta la
     traducción o el formato del número);
   - respuestas incorrectas calificadas como 1 → la regla es demasiado laxa.
3. Revisa `tokens_max_llamada`: ninguno debe acercarse a `num_ctx`.
4. Revisa los fragmentos que BM25 recupera para cada pregunta (imprime sus ids). No los "arregles",
   pero entiende qué pasa para poder explicarlo.
5. **Borra la prueba** (`prueba.jsonl` y sus trazas) antes de la corrida oficial, para que no se
   mezcle con los resultados.

Solo cuando las 20 calificaciones coincidan con tu revisión manual, fija la regla y corre lo oficial.

---

## 14. Paso 10 — Corrida oficial

```bash
caffeinate -i python -u codigo/correr.py > resultados/corrida_log.txt 2>&1 &   # macOS: evita que se duerma
tail -f resultados/corrida_log.txt                                             # ver avance (Ctrl+C solo cierra la vista)
```

- En Linux/Windows usa el equivalente para evitar la suspensión, o cambia la configuración de energía.
- No cierres la laptop ni apagues la base de datos/Ollama mientras corre.
- Si se interrumpe, relanza el mismo comando: es reanudable.
- Al final, `grep -c ERROR resultados/corrida_log.txt` debe dar 0 (o explicar cada error).

---

## 15. Paso 11 — Los 5 CSV (especificación exacta)

### 15.1 Formato

- Nombres: `necesidad_1.csv`, `necesidad_2.csv`, …, `necesidad_5.csv` (N1 → archivo 1, etc.).
- Codificación **UTF-8**.
- **SIN fila de encabezado.** La primera línea del archivo ya es la iteración 1 de la etapa inicial.
- **Exactamente 40 filas** por archivo: 10 de `inicial`, 10 de `fewshot`, 10 de `rag`, 10 de `harness`,
  en ese orden, con `iteracion` de 1 a 10 dentro de cada etapa.
- **9 columnas, en este orden:**

| # | Columna | Contenido | Ejemplo |
|---|---|---|---|
| 1 | `matricula` | Matrícula del alumno (igual en todas las filas) | `<MATRÍCULA>` |
| 2 | `necesidad_id` | `N1` … `N5` | `N1` |
| 3 | `etapa` | `inicial`, `fewshot`, `rag` o `harness` (siempre igual escrito) | `rag` |
| 4 | `iteracion` | 1 a 10 | `3` |
| 5 | `prompt` | La pregunta + resumen del contexto + ruta del prompt completo | ver abajo |
| 6 | `respuesta_esperada` | La respuesta verificada (igual en las 40 filas) | `Tables, con una ganancia total de -$17,725.48` |
| 7 | `respuesta_obtenida` | Lo que respondió el modelo, **en una sola línea** | `RESPUESTA: … \| EVIDENCIA: …` |
| 8 | `acierto` | `1` o `0` | `0` |
| 9 | `cambio_aplicado` | En la iteración 1 de cada etapa: qué cambió respecto a la etapa anterior. En las iteraciones 2–10: `sin cambios` | ver abajo |

### 15.2 Columna `prompt`

El prompt completo puede tener miles de caracteres (tablas enteras). Pon la pregunta, un resumen del
contexto y la ruta del archivo con el prompt exacto:

```
PREGUNTA: <pregunta> | Contexto: <qué recibió en esta etapa> | Prompt completo: prompts/completos/n1_rag.txt
```

### 15.3 Columna `respuesta_obtenida`

La respuesta del modelo tiene saltos de línea. Únelos en una sola línea con ` | `:
`" | ".join(l.strip() for l in texto.splitlines() if l.strip())`. Si la corrida dio error:
`ERROR: <mensaje>`. Si vino vacía: cadena vacía, y `acierto` 0.

### 15.4 Columna `cambio_aplicado`

- `inicial`, iteración 1: `Línea base: prompt de sistema, pregunta y tabla completa de la necesidad`
- `fewshot`, iteración 1: `Se agrega un ejemplo resuelto de la misma técnica sobre otros datos del dataset`
- `rag`, iteración 1: `La tabla completa se sustituye por los 5 fragmentos que recupera BM25; se conserva el ejemplo`
- `harness`, iteración 1: `El modelo reúne la evidencia con herramientas (<cuáles>), hasta N llamadas`
- Iteraciones 2 a 10: `sin cambios` (si el protocolo es fijo, que es lo correcto para medir ACC).

### 15.5 Código

Usa el módulo `csv` de Python (pone comillas automáticamente cuando el texto tiene comas o comillas).
**No uses `DictWriter.writeheader()`**: eso agrega el encabezado prohibido.

```python
import csv
with open(f"csv/necesidad_{k}.csv", "w", encoding="utf-8", newline="") as f:
    csv.writer(f).writerows(filas)   # filas = lista de listas con las 9 columnas en orden; SIN encabezado
```

### 15.6 Verificación (córrela siempre)

```bash
wc -l csv/*.csv                         # cada uno debe decir 40
head -c 300 csv/necesidad_1.csv         # la primera línea debe empezar con la matrícula, NO con "matricula,"
python3 -c "
import csv
for k in range(1,6):
    filas=list(csv.reader(open(f'csv/necesidad_{k}.csv',encoding='utf-8')))
    assert len(filas)==40 and all(len(f)==9 for f in filas), k
    assert [f[2] for f in filas]==['inicial']*10+['fewshot']*10+['rag']*10+['harness']*10, k
    assert all(f[7] in ('0','1') for f in filas), k
print('CSV OK')"
```

Además genera `resultados/matriz_acc.csv` (este sí con encabezado, porque no es entregable con formato
fijo) y un `resumen.json` con aciertos, segundos promedio y tokens promedio por celda: de ahí salen
las tablas del PDF.

---

## 16. Paso 12 — Auditar los resultados

Antes de escribir el PDF, **revisa las celdas sospechosas** (las de 0%, las que bajan respecto a la
etapa anterior, y cualquier 100% de una etapa débil):

1. Imprime las 10 respuestas de esa celda y lee qué dijo el modelo.
2. Decide si es **falla del modelo** (se reporta) o **falla de la calificación** (se corrige el código
   de calificación **y se recalifica todo con la regla corregida**, documentándolo; no solo esa celda).
3. Haz un barrido automático: recalifica usando el texto completo en vez de solo la línea RESPUESTA y
   lista las diferencias. Cada diferencia te dice algo (p. ej. el modelo calcula bien en la EVIDENCIA
   pero escribe otra cifra en la RESPUESTA).
4. Saca la respuesta más frecuente de cada celda (`collections.Counter`): es la mejor materia prima
   para las observaciones.

Hallazgos típicos (todos reales en un modelo de 8B) que vale la pena buscar y explicar:
- **Confusión de signo**: reporta como pérdida algo que tiene ganancia positiva.
- **Tablas grandes**: con cientos de filas no encuentra la fila correcta (p. ej. la posición 159 de 793).
- **Cálculo inconsistente**: en la EVIDENCIA calcula 69.04% pero en la RESPUESTA escribe 71.4%.
- **Formato**: identifica el rango "20-30%" en la evidencia pero responde solo "30%"; el few-shot lo
  corrige porque fija el formato.
- **RAG léxico**: BM25 trae tablas parecidas (otra dimensión) en vez de la correcta.
- **Harness con datos correctos pero razonamiento incorrecto**: la herramienta devuelve la tabla
  correcta y aun así elige la fila equivocada.
- **Herramienta RAG no usada** dentro del harness.

**Honestidad:** reporta los números como salieron. Un 0% bien explicado vale más que un resultado
"ajustado". No repitas corridas para quedarte con las mejores.

---

## 17. Paso 13 — El PDF (máximo 3 páginas)

### 17.1 Contenido obligatorio (en este orden)

1. **Datos del alumno, dataset y necesidades**
   - Alumno (nombre, matrícula, grupo), dataset (nombre + URL), empresa/caso, alcance (qué tabla/base).
   - Tabla N1–N5: ID | Pregunta | Respuesta correcta verificada.
2. **Configuración utilizada**
   - Computadora: SO, procesador, RAM, GPU.
   - Modelo local: versión de Ollama, modelo y etiqueta, cuantización, temperatura, contexto, límite
     de salida.
   - Tabla Etapa | Qué recibe el modelo (Inicial, Few-shot, RAG con método/tamaño de fragmento/top-k/
     "sin embeddings", Harness con nombre y herramientas).
   - **Traza de uso del harness**: una corrida real, paso a paso (herramienta llamada con sus
     argumentos → resultado resumido → respuesta final).
3. **Resultados**
   - Regla de acierto (en 2–3 líneas).
   - **Matriz ACC** 5×4 + fila de promedio.
   - Costo por intento (segundos y tokens de entrada promedio por etapa).
   - 3–5 observaciones basadas en los datos (ver paso 12).
   - Lista corta de entregables.

### 17.2 Datos de la computadora (macOS)

```bash
sw_vers -productVersion                                   # versión de macOS
system_profiler SPHardwareDataType | grep -E "Model Name|Chip|Memory"
sysctl -n hw.ncpu hw.perflevel0.physicalcpu hw.perflevel1.physicalcpu   # núcleos total / rendimiento / eficiencia
system_profiler SPDisplaysDataType | grep -E "Chipset|Cores|Metal"     # GPU integrada
ollama --version
```

En Windows: `systeminfo`, `wmic cpu get name`, `nvidia-smi` (si hay GPU NVIDIA). En Linux:
`lscpu`, `free -h`, `nvidia-smi`.

### 17.3 Si el alumno tiene plantilla Word (portada con logos)

- **La portada cuenta como página**: quedan 2 páginas para el contenido. Planéalo desde el inicio.
- Manera confiable de llenarla con código: el `.docx` es un zip. Descomprímelo, inserta el contenido
  (párrafos `<w:p>` y tablas `<w:tbl>`) en `word/document.xml` **justo antes de `<w:sectPr`** (al
  final del cuerpo), con un salto de página `<w:p><w:r><w:br w:type="page"/></w:r></w:p>` primero, y
  vuelve a comprimir (pon `[Content_Types].xml` como primer archivo del zip).
- Usa la misma fuente de la plantilla (mira `word/styles.xml`, `<w:docDefaults>`), cuerpo de 10.5–11 pt
  y tablas de 9.5–10 pt. Para que quepa, **recorta texto**, no achiques la letra por debajo de 10 pt.
- Valida que el XML esté bien formado (`xml.dom.minidom.parseString`).

### 17.4 Convertir a PDF y verificar páginas

- **macOS con Pages** (funcionó de forma automatizable). Copia el archivo dentro del contenedor de
  Pages para evitar el bloqueo del sandbox:
  ```bash
  P=~/Library/Containers/com.apple.iWork.Pages/Data/tmp_conv; mkdir -p "$P"; cp informe.docx "$P/"
  osascript -e "tell application \"Pages\"
    set d to open POSIX file \"$P/informe.docx\"
    export d to POSIX file \"$P/informe.pdf\" as PDF
    close d saving no
  end tell"
  ```
- **Microsoft Word por AppleScript** puede quedarse colgado (sandbox, diálogos de permisos o de inicio
  de sesión que no se ven): si no responde en ~60 s, no insistas; usa Pages o pide al alumno que lo
  abra y haga *Archivo → Guardar como → PDF*.
- **LibreOffice** (si está instalado): `soffice --headless --convert-to pdf informe.docx`.
- macOS no trae el comando `timeout`; para limitar el tiempo de un comando usa
  `perl -e 'alarm 90; exec @ARGV' <comando>`.
- **Verifica siempre**: `pdfinfo informe.pdf | grep Pages` debe dar ≤ 3. Renderiza las páginas
  (`pdftoppm -jpeg -r 70 informe.pdf p`) y míralas: tablas cortadas, texto encimado, portada intacta.
- Word y Pages pueden paginar un poco distinto: deja algo de espacio libre en la última página.

---

## 18. Errores reales que se pueden evitar

| Error | Consecuencia | Cómo evitarlo |
|---|---|---|
| Poner encabezado en los CSV | Incumple "sin el encabezado" (lo hizo una entrega de referencia) | `csv.writer(...).writerows(filas)`, nunca `writeheader()`; verificar con `head` |
| Seguir las plantillas CSV del ejemplo con otras columnas | Formato incorrecto | Usar las 9 columnas oficiales |
| No fijar `num_ctx` | El prompt se trunca en silencio y el modelo falla por falta de datos | Fijarlo en las opciones y revisar `prompt_eval_count` |
| Necesidades con respuesta de tabla o abierta | No se puede calificar 1/0 | Una pregunta = un nombre + una cifra (o un rango/porcentaje) |
| Ejemplo few-shot que contiene la respuesta evaluada | Few-shot "acierta" copiando; viola las instrucciones | Otro corte del dataset; comprobar que su resultado sea distinto |
| Calificar el texto completo | Falsos positivos por cifras de la evidencia | Calificar solo la línea `RESPUESTA:` |
| No aceptar traducciones | Falsos negativos (el modelo dice "muebles", la regla busca "furniture") | Aceptar ambas formas |
| Cambiar la regla de acierto después de ver los resultados | Resultados sesgados | Fijarla tras la prueba de humo; reportar casos límite en observaciones |
| Ajustar la base de conocimiento para que BM25 "le atine" | Sesgo a favor de RAG | Diseñar la base una vez, con distractores, y no tocarla |
| Reutilizar historial entre iteraciones | Viola "sesión nueva por intento" | Lista de mensajes nueva en cada corrida |
| Decimales y enteros mal convertidos (`2014.0`) | Tablas raras que confunden al modelo | Convertir `Decimal`→`float` pero dejar `int` como `int` |
| psycopg2: escribir `%%` en SQL sin parámetros | El texto queda literal `'0%%'` | Con `params=None` usa `%` simple; `%%` solo cuando pasas parámetros |
| Tool call escrito como texto (`{"name": ...}`) | La corrida del harness responde basura | Detectarlo y reintentar una vez (registrar el reintento en la traza) |
| La computadora se duerme a mitad de la corrida | Corrida cortada | `caffeinate -i` (macOS) y corredor reanudable |
| Mezclar la prueba de humo con lo oficial | CSV con filas de más o duplicadas | Prueba en archivo aparte y borrarla antes |
| Inventar la URL o datos del alumno | Información falsa en la entrega | Preguntar y verificar (paso 3) |
| Portada + contenido en más de 3 páginas | Incumple el límite | Contar la portada; verificar con `pdfinfo` |
| Modelo "thinking" sin desactivar el pensamiento | Respuestas vacías por agotar `num_predict` | `think: false` o subir el límite |

---

## 19. Checklist final de entrega

**PDF**
- [ ] ≤ 3 páginas (contando portada), verificado con `pdfinfo`.
- [ ] Nombre completo, matrícula y grupo.
- [ ] Dataset con URL y empresa/caso.
- [ ] N1–N5 con pregunta y respuesta verificada.
- [ ] SO, procesador, RAM, GPU.
- [ ] Versión de Ollama, modelo+etiqueta, cuantización, temperatura, contexto, límite de salida.
- [ ] Descripción de Inicial, Few-shot, RAG (método, tamaño de fragmento, top-k, embeddings: no/sí) y
      Harness (nombre, herramientas, **traza de uso**).
- [ ] Matriz ACC 5×4 con los números de `matriz_acc.csv`.

**CSV**
- [ ] `necesidad_1.csv` … `necesidad_5.csv`, UTF-8.
- [ ] 40 filas cada uno, **sin encabezado**, 9 columnas en el orden oficial.
- [ ] Etapas en orden inicial → fewshot → rag → harness, iteraciones 1–10.
- [ ] `acierto` solo 0/1; `cambio_aplicado` descrito en la iteración 1 y "sin cambios" en el resto.
- [ ] La matriz del PDF coincide con contar los 1 de cada CSV.

**Carpeta**
- [ ] `config.json`, `prompts/` (incluidos los 20 prompts completos), `codigo/`, `datos/`,
      `resultados/corridas.jsonl`, `resultados/trazas/`, `README.md` con cómo reproducir.
- [ ] Sin contraseñas ni archivos `.env` con credenciales.

---

## 20. Tiempos aproximados

Medidos con `llama3.1:8b` Q4_K_M en un Apple M4 con 16 GB:

| Tarea | Tiempo |
|---|---|
| Elegir y verificar necesidades | 30–60 min |
| Código (datos, prompts, BM25, harness, corredor, CSV) | 1–2 h |
| Prueba de humo (20 corridas) + revisión | 10–20 min |
| Corrida oficial (200 corridas) | 40–90 min (una tabla de ~800 filas puede tardar 2–3 min por llamada sin caché) |
| Auditoría + PDF | 45–90 min |

Por corrida: Inicial/Few-shot/RAG con tablas chicas ≈ 5–10 s; Harness ≈ 10–20 s (varias llamadas).
