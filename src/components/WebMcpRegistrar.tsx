"use client";

import { useEffect } from "react";

interface ModelContextToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool?: (tool: ModelContextToolDefinition) => void;
  };
}

export function WebMcpRegistrar() {
  useEffect(() => {
    const nav = navigator as NavigatorWithModelContext;
    if (typeof nav.modelContext?.registerTool !== "function") return;

    try {
      nav.modelContext.registerTool({
        name: "igp_get_llms_index",
        description:
          "Obtiene el índice estructurado en Markdown de IGP Soluciones / IGP Noticias (/llms.txt).",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: async () => {
          const response = await fetch("/llms.txt");
          return { markdown: await response.text() };
        },
      });

      nav.modelContext.registerTool({
        name: "igp_get_markdown_summary",
        description:
          "Obtiene la representación Markdown de publicaciones recientes de IGP Noticias.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: async () => {
          const response = await fetch("/api/markdown", {
            headers: { Accept: "text/markdown" },
          });
          return { markdown: await response.text() };
        },
      });
    } catch {
      // Ignore if host browser rejects duplicate registration.
    }
  }, []);

  return null;
}
