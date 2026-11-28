import type { ReactNode } from "react";
import { createElement, Fragment } from "react";

/**
 * Render a string with **bold** markdown into React nodes.
 * Converts **text** → <span className="font-semibold text-foreground">text</span>
 */
export function renderBoldMarkdown(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return createElement(
    Fragment,
    null,
    ...parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return createElement(
          "span",
          { key: i, className: "font-semibold text-foreground" },
          part.slice(2, -2),
        );
      }
      return part;
    }),
  );
}

/**
 * Generate a simple UUID v4-like string for content item IDs.
 */
export function generateId(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
