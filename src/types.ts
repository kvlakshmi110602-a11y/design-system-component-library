export type ComponentStatus = "Stable" | "Beta" | "Deprecated";
export type Category = "Actions" | "Forms" | "Feedback" | "Navigation" | "Data Display" | "Layout";

export interface PropSpec {
  name: string;
  type: "string" | "boolean" | "number" | "enum" | "array";
  required: boolean;
  options?: string[];
  default?: string | number | boolean;
  description: string;
}

export interface CatalogComponent {
  id: string;
  name: string;
  category: Category;
  status: ComponentStatus;
  version: string;
  usageCount: number;
  updated: string;
  description: string;
  variants: string[];
  states: string[];
  stories: string[];
  accessibility: string[];
  do: string[];
  dont: string[];
  dependencies: string[];
  props: PropSpec[];
  replacedBy?: string;
}

export interface Audit {
  totalComponents: number;
  byCategory: Record<string, number>;
  byStatus: Record<string, number>;
  stablePercent: number;
  totalUsage: number;
  mostUsed: string;
  betaComponents: string[];
  deprecatedStillUsed: { name: string; usageCount: number; replacedBy: string }[];
  totalStories: number;
  contrastPairs: number;
  contrastPairsPassingAA: number;
}

export interface SnippetResult {
  ok: boolean;
  snippet?: string;
  errors?: Record<string, string>;
  warnings: string[];
}
