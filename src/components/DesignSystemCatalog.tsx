import React, { useEffect, useState } from "react";
import type { Audit, CatalogComponent, SnippetResult } from "../types";
import { Button, StatusBadge } from "./ui";

/**
 * Storybook-style catalog: browse components by category/status, read each
 * component's props, stories, accessibility notes and do/don't guidance,
 * then generate a validated JSX snippet in the prop playground.
 * Data comes from the Node.js REST API in server/server.js.
 */
export function DesignSystemCatalog() {
  const [components, setComponents] = useState<CatalogComponent[]>([]);
  const [audit, setAudit] = useState<Audit | null>(null);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<CatalogComponent | null>(null);
  const [snippet, setSnippet] = useState<SnippetResult | null>(null);

  useEffect(() => {
    fetch("/api/audit").then((r) => r.json()).then(setAudit);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (status) params.set("status", status);
    fetch(`/api/components?${params}`)
      .then((r) => r.json())
      .then((data) => setComponents(data.results ?? []));
  }, [category, status]);

  async function generateExample(component: CatalogComponent) {
    // A realistic example per component would come from its first story;
    // here we send its required props with sample values.
    const props: Record<string, unknown> = {};
    for (const p of component.props) {
      if (!p.required) continue;
      props[p.name] =
        p.type === "array" ? ["Overview", "Payments"]
        : p.type === "number" ? 1
        : p.type === "boolean" ? true
        : p.name === "activeId" ? "Overview"
        : `Sample ${p.name}`;
    }
    const res = await fetch("/api/playground/snippet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ componentId: component.id, props }),
    });
    setSnippet(await res.json());
  }

  return (
    <main>
      <h1>Design System Component Library</h1>
      {audit ? (
        <p aria-live="polite">
          {audit.totalComponents} components · {audit.stablePercent}% Stable · {audit.totalStories} stories ·{" "}
          {audit.contrastPairsPassingAA}/{audit.contrastPairs} token contrast pairs pass WCAG AA.
        </p>
      ) : null}

      <label>
        Category{" "}
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All</option>
          {["Actions", "Forms", "Feedback", "Navigation", "Data Display", "Layout"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>{" "}
      <label>
        Status{" "}
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          {["Stable", "Beta", "Deprecated"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>

      <ul>
        {components.map((c) => (
          <li key={c.id}>
            <h2>{c.name}</h2>
            <StatusBadge tone={c.status === "Stable" ? "success" : c.status === "Beta" ? "warning" : "danger"}>
              {c.status}
            </StatusBadge>{" "}
            <span>
              {c.category} · v{c.version} · used on {c.usageCount} sample screens
            </span>
            <p>{c.description}</p>
            <Button
              variant="secondary"
              onClick={() => {
                setSelected(c);
                setSnippet(null);
              }}
            >
              View {c.name} details
            </Button>
          </li>
        ))}
      </ul>

      {selected ? (
        <section aria-labelledby="detail-title">
          <h2 id="detail-title">{selected.name}</h2>
          <p>
            <strong>Stories:</strong> {selected.stories.join(", ")}
          </p>
          <table>
            <caption>{selected.name} props</caption>
            <thead>
              <tr><th>Prop</th><th>Type</th><th>Requirement</th></tr>
            </thead>
            <tbody>
              {selected.props.map((p) => (
                <tr key={p.name}>
                  <td><code>{p.name}</code></td>
                  <td>{p.type}{p.options ? `: ${p.options.join(" | ")}` : ""}</td>
                  <td>{p.required ? "Required" : "Optional"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Accessibility</h3>
          <ul>{selected.accessibility.map((note) => <li key={note}>{note}</li>)}</ul>
          <Button onClick={() => generateExample(selected)}>Generate example snippet</Button>
          {snippet?.ok ? <pre>{snippet.snippet}</pre> : null}
          {snippet && !snippet.ok ? (
            <p role="alert">{Object.values(snippet.errors ?? {}).join(" ")}</p>
          ) : null}
          {snippet?.warnings.map((w) => (
            <p key={w}>Warning: {w}</p>
          ))}
        </section>
      ) : null}
    </main>
  );
}
