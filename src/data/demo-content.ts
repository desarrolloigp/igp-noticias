import { newsArticleSchema, strategySchema } from "@/domain/content";
import type { NewsArticle } from "@/domain/content";

type DemoArticleInput = Pick<
  NewsArticle,
  "id" | "slug" | "title" | "summary" | "body" | "category"
>;

function createDemoArticle(article: DemoArticleInput): NewsArticle {
  return newsArticleSchema.parse({
    ...article,
    assets: [],
    language: "es",
    source: {
      platform: "demo",
      sourceName: "Contenido ficticio IGP",
      sourceUrl: null,
      capturedAt: null,
    },
    status: "review",
    editorReviewedAt: null,
    createdAt: null,
    publishedAt: null,
    scheduledFor: null,
    isDemo: true,
  });
}

export const demoArticles: NewsArticle[] = [
  createDemoArticle({
    id: "demo-options-context",
    slug: "leer-alerta-opciones-con-contexto",
    title: "Cómo leer una alerta de opciones sin perder el contexto",
    summary:
      "Ejemplo pedagógico para identificar qué datos faltan antes de interpretar una alerta de flujo.",
    body: "Una alerta de flujo, por sí sola, no confirma una dirección ni constituye una instrucción. Una nota real debería verificar el origen, la hora, el instrumento, el vencimiento y los campos disponibles, dejando explícito todo dato que falte.\n\nEste texto es ficticio y se incluye para probar el diseño editorial. No se basa en mensajes de Tradeul, datos de mercado ni una situación actual.",
    category: "options-flow",
  }),
  createDemoArticle({
    id: "demo-editorial-traceability",
    slug: "titular-contexto-nota-verificable",
    title: "Del titular al contexto: cómo se construye una nota verificable",
    summary:
      "Propuesta visual para presentar el origen, el contexto y la revisión editorial de una publicación.",
    body: "Una publicación informativa debería distinguir con claridad la fuente original, el contexto añadido por el equipo y los puntos que todavía no se han podido confirmar.\n\nEsta nota de muestra no cita una fuente real. Sirve para validar cómo se mostrarían la trazabilidad y la revisión antes de habilitar una publicación.",
    category: "markets",
  }),
  createDemoArticle({
    id: "demo-macro-reading",
    slug: "dato-macro-interpretacion",
    title: "Datos macroeconómicos: separar el dato de su interpretación",
    summary:
      "Ejemplo de estructura que diferencia un dato verificado, el comentario editorial y las dudas pendientes.",
    body: "En una nota macroeconómica, el dato observado y su interpretación no son lo mismo. La ficha editorial del portal debería identificar qué información está respaldada por una fuente y qué parte corresponde a contexto o análisis.\n\nEl contenido es ilustrativo; no describe un indicador, una publicación ni una coyuntura real.",
    category: "macro",
  }),
  createDemoArticle({
    id: "demo-risk-reading",
    slug: "lectura-estructurada-contexto-riesgo",
    title: "Lectura estructurada: contexto, hipótesis y riesgo",
    summary:
      "Plantilla ilustrativa para organizar antecedentes y riesgos sin convertir una noticia en recomendación.",
    body: "Una lectura estructurada puede separar antecedentes, hipótesis y riesgos conocidos. En este prototipo no se presentan niveles, activos ni escenarios operativos porque no existe una fuente real que los sustente.\n\nEste ejemplo valida el formato y no describe una estrategia de inversión.",
    category: "strategy",
  }),
  createDemoArticle({
    id: "demo-options-terms",
    slug: "prima-volumen-interes-abierto-contexto",
    title: "Prima, volumen e interés abierto: conceptos que requieren contexto",
    summary:
      "Muestra educativa sobre cómo definir términos sin atribuirlos a una alerta o activo real.",
    body: "En una futura publicación, los términos técnicos deberían explicarse con precisión y sin inferir intenciones de mercado a partir de un solo dato. Cualquier cifra tendría que conservar su fuente y su momento de captura.\n\nNo se incluyen cifras ni una alerta real. El artículo es ficticio y exclusivamente demostrativo.",
    category: "options-flow",
  }),
  createDemoArticle({
    id: "demo-source-traceability",
    slug: "trazabilidad-editorial-fuente-visible",
    title: "Trazabilidad editorial: una historia con fuente visible",
    summary:
      "Ejemplo de cómo conservar la referencia y la fecha de origen en una noticia revisada por el equipo.",
    body: "La ficha de una noticia debería ayudar a distinguir la fuente original de la redacción de IGP. Si la fuente, el enlace o la fecha no están disponibles, el portal debería indicarlo en vez de completar esos campos por inferencia.\n\nEste contenido no tiene fuente externa y no ha sido revisado para publicación.",
    category: "markets",
  }),
];

export const demoArticle = demoArticles[0];

export const demoStrategy = strategySchema.parse({
  id: "demo-strategy",
  slug: "ejemplo-de-estrategia",
  title: "Vista demostrativa de estrategia",
  asset: "No especificado",
  summary: "Estructura de muestra sin una señal o escenario de mercado real.",
  context: "Las zonas de entrada, objetivo y riesgo están vacías deliberadamente. Esta página valida la presentación; no describe una operación.",
  entryZone: null,
  targetZone: null,
  riskContext: null,
  source: {
    platform: "demo",
    sourceName: "Contenido de demostración",
    sourceUrl: null,
    capturedAt: null,
  },
  status: "review",
  editorReviewedAt: null,
  createdAt: null,
  publishedAt: null,
  scheduledFor: null,
  isDemo: true,
  disclaimer: "Demostración visual. No es asesoría, recomendación ni instrucción de inversión.",
});
