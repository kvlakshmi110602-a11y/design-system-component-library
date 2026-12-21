"use strict";
/**
 * Design System Component Library — shared core.
 * Fictional sample data only: a component catalog, design tokens,
 * prop validation, JSX snippet generation and a library audit.
 * Used by the REST API, the demo page and the tests so they never disagree.
 */

const TOKENS = {
  colors: [
    { name: "color.ink", value: "#16130e", role: "Primary text" },
    { name: "color.paper", value: "#f6f4ef", role: "Page background" },
    { name: "color.surface", value: "#ffffff", role: "Card / input background" },
    { name: "color.brand", value: "#c8102e", role: "Primary action / accent" },
    { name: "color.success", value: "#137333", role: "Success text and icons" },
    { name: "color.warning", value: "#8a5a00", role: "Warning text and icons" },
    { name: "color.danger", value: "#b3261e", role: "Error text and icons" },
    { name: "color.info", value: "#0b57d0", role: "Informational text and links" },
    { name: "color.muted", value: "#5f6368", role: "Secondary text" },
    { name: "color.border", value: "#d8d2c4", role: "Borders and dividers (non-text)" },
  ],
  spacing: [4, 8, 12, 16, 24, 32, 48].map((px, i) => ({ name: `space.${i + 1}`, value: `${px}px`, px })),
  radius: [
    { name: "radius.sm", value: "4px" },
    { name: "radius.md", value: "8px" },
    { name: "radius.lg", value: "12px" },
    { name: "radius.pill", value: "999px" },
  ],
  typography: [12, 14, 16, 20, 24, 32].map((px) => ({
    name: `font.size.${px}`,
    value: `${px}px`,
    px,
    largeText: px >= 24,
  })),
};

/** Text/background token pairs the library promises to keep accessible. */
const CONTRAST_PAIRS = [
  { foreground: "color.ink", background: "color.paper", usage: "Body text on page" },
  { foreground: "color.ink", background: "color.surface", usage: "Body text on cards" },
  { foreground: "color.surface", background: "color.brand", usage: "Primary button label" },
  { foreground: "color.surface", background: "color.ink", usage: "Dark header text" },
  { foreground: "color.success", background: "color.surface", usage: "Success message" },
  { foreground: "color.warning", background: "color.surface", usage: "Warning message" },
  { foreground: "color.danger", background: "color.surface", usage: "Error message" },
  { foreground: "color.info", background: "color.surface", usage: "Link / info message" },
  { foreground: "color.muted", background: "color.surface", usage: "Secondary text on cards" },
  { foreground: "color.muted", background: "color.paper", usage: "Secondary text on page" },
];

const prop = (name, type, opts = {}) => ({
  name,
  type,
  required: Boolean(opts.required),
  ...(opts.options ? { options: opts.options } : {}),
  ...(opts.default !== undefined ? { default: opts.default } : {}),
  description: opts.description || "",
});

const COMPONENTS = [
  {
    id: "button", name: "Button", category: "Actions", status: "Stable", version: "2.4.0",
    usageCount: 48, updated: "2026-12-10", childrenProp: "label",
    description: "Primary way to trigger an action: submit a premium payment, save a beneficiary, start a claim.",
    variants: ["primary", "secondary", "ghost", "danger"],
    states: ["default", "hover", "focus-visible", "disabled", "loading"],
    stories: ["Primary", "Secondary", "Danger", "Loading", "Disabled"],
    accessibility: ["Real <button> element", "Visible focus ring (3px brand outline)", "Loading sets aria-busy and keeps the label readable", "Disabled state is never conveyed by color alone"],
    do: ["Use one primary button per view", "Label with a verb: 'Pay premium', not 'OK'"],
    dont: ["Do not use a button for navigation — use a link", "Do not disable without explaining why nearby"],
    dependencies: [],
    props: [
      prop("label", "string", { required: true, description: "Visible button text (rendered as children)." }),
      prop("variant", "enum", { options: ["primary", "secondary", "ghost", "danger"], default: "primary" }),
      prop("size", "enum", { options: ["sm", "md", "lg"], default: "md" }),
      prop("disabled", "boolean", { default: false }),
      prop("loading", "boolean", { default: false, description: "Shows progress and sets aria-busy." }),
    ],
  },
  {
    id: "text-input", name: "TextInput", category: "Forms", status: "Stable", version: "2.1.0",
    usageCount: 42, updated: "2026-12-08",
    description: "Labelled text field with hint and error text wired up with aria-describedby.",
    variants: ["text", "email", "password", "number"],
    states: ["default", "focus", "error", "disabled", "read-only"],
    stories: ["WithHint", "WithError", "Required", "Disabled"],
    accessibility: ["Label is always visible, never placeholder-only", "Hint and error ids are referenced by aria-describedby", "Error sets aria-invalid and is announced, not color-only"],
    do: ["Write hints as examples: 'For example, 01/15/1990'"],
    dont: ["Do not rely on placeholder text as the label"],
    dependencies: [],
    props: [
      prop("label", "string", { required: true }),
      prop("type", "enum", { options: ["text", "email", "password", "number"], default: "text" }),
      prop("hint", "string", { description: "Helper text shown under the label." }),
      prop("error", "string", { description: "Error message; replaces the hint visually." }),
      prop("required", "boolean", { default: false }),
      prop("disabled", "boolean", { default: false }),
    ],
  },
  {
    id: "select", name: "Select", category: "Forms", status: "Stable", version: "1.9.0",
    usageCount: 31, updated: "2026-11-28",
    description: "Native select for choosing one option, e.g. product, state or payment frequency.",
    variants: ["default", "error"],
    states: ["default", "focus", "error", "disabled"],
    stories: ["ProductPicker", "WithError", "Disabled"],
    accessibility: ["Native <select> keeps platform keyboard and screen-reader behavior", "Visible label linked with htmlFor"],
    do: ["Sort options the way users expect (alphabetical for states)"],
    dont: ["Do not use for fewer than 3 options — use radio buttons"],
    dependencies: [],
    props: [
      prop("label", "string", { required: true }),
      prop("options", "array", { required: true, description: "Non-empty list of option labels." }),
      prop("value", "string", { description: "Currently selected option." }),
      prop("error", "string"),
      prop("disabled", "boolean", { default: false }),
    ],
  },
  {
    id: "checkbox", name: "Checkbox", category: "Forms", status: "Stable", version: "1.7.0",
    usageCount: 27, updated: "2026-11-20",
    description: "Single on/off choice, e.g. paperless statements or consent acknowledgements.",
    variants: ["default", "indeterminate"],
    states: ["unchecked", "checked", "indeterminate", "focus", "disabled"],
    stories: ["Consent", "IndeterminateGroup", "Disabled"],
    accessibility: ["Native checkbox input", "Click target includes the label text", "Indeterminate is set via the DOM property, not an attribute"],
    do: ["Phrase the label as the thing being agreed to"],
    dont: ["Do not use for an immediate-effect setting — use Switch"],
    dependencies: [],
    props: [
      prop("label", "string", { required: true }),
      prop("checked", "boolean", { default: false }),
      prop("indeterminate", "boolean", { default: false, description: "Mixed state for 'select all' groups." }),
      prop("disabled", "boolean", { default: false }),
    ],
  },
  {
    id: "switch", name: "Switch", category: "Forms", status: "Beta", version: "0.9.0",
    usageCount: 12, updated: "2026-12-12",
    description: "Immediate-effect toggle for preferences such as email notifications.",
    variants: ["default"],
    states: ["off", "on", "focus", "disabled"],
    stories: ["NotificationsOn", "NotificationsOff"],
    accessibility: ["role=switch with aria-checked", "State is also written in text (On/Off), never color-only"],
    do: ["Apply the change immediately and confirm it"],
    dont: ["Do not use inside a form that needs a Save button — use Checkbox"],
    dependencies: [],
    props: [
      prop("label", "string", { required: true }),
      prop("checked", "boolean", { default: false }),
      prop("disabled", "boolean", { default: false }),
    ],
  },
  {
    id: "status-badge", name: "StatusBadge", category: "Data Display", status: "Stable", version: "2.0.0",
    usageCount: 39, updated: "2026-12-05", childrenProp: "label",
    description: "Short status pill for claims, payments and policies: Paid, Pending, Failed, Scheduled.",
    variants: ["neutral", "success", "warning", "danger", "info"],
    states: ["default"],
    stories: ["ClaimPaid", "PaymentFailed", "PolicyPending"],
    accessibility: ["Status is real text, so meaning survives without color", "Tone colors meet AA contrast on their badge backgrounds"],
    do: ["Keep labels to one or two words"],
    dont: ["Do not put sentences or actions inside a badge"],
    dependencies: [],
    props: [
      prop("label", "string", { required: true, description: "Status text (rendered as children)." }),
      prop("tone", "enum", { options: ["neutral", "success", "warning", "danger", "info"], default: "neutral" }),
    ],
  },
  {
    id: "alert", name: "Alert", category: "Feedback", status: "Stable", version: "1.8.0",
    usageCount: 24, updated: "2026-11-25", childrenProp: "title",
    description: "Inline message for form errors, payment confirmations and policy notices.",
    variants: ["success", "warning", "danger", "info"],
    states: ["default", "dismissed"],
    stories: ["PaymentConfirmed", "FormErrors", "DismissibleNotice"],
    accessibility: ["role=alert for errors, role=status for confirmations", "Icon is decorative (aria-hidden); tone is also in the text"],
    do: ["Say what happened and what to do next"],
    dont: ["Do not stack more than one alert per form"],
    dependencies: ["button"],
    props: [
      prop("title", "string", { required: true, description: "Message heading (rendered as children)." }),
      prop("tone", "enum", { options: ["success", "warning", "danger", "info"], default: "info" }),
      prop("dismissible", "boolean", { default: false }),
    ],
  },
  {
    id: "card", name: "Card", category: "Layout", status: "Stable", version: "1.6.0",
    usageCount: 35, updated: "2026-11-18", childrenProp: "title",
    description: "Grouped surface for a policy summary, account balance or document.",
    variants: ["flat", "raised"],
    states: ["default", "hover (interactive only)"],
    stories: ["PolicySummary", "InteractiveCard"],
    accessibility: ["Heading order stays logical inside the card", "Interactive cards use one real link/button, not a clickable div"],
    do: ["One topic per card"],
    dont: ["Do not nest cards inside cards"],
    dependencies: ["status-badge"],
    props: [
      prop("title", "string", { required: true, description: "Card heading (rendered as children)." }),
      prop("elevation", "enum", { options: ["flat", "raised"], default: "flat" }),
      prop("interactive", "boolean", { default: false }),
    ],
  },
  {
    id: "tabs", name: "Tabs", category: "Navigation", status: "Stable", version: "2.2.0",
    usageCount: 18, updated: "2026-12-01",
    description: "Switch between related views: Overview, Documents, Payments, Beneficiaries.",
    variants: ["horizontal", "vertical"],
    states: ["selected", "unselected", "focus"],
    stories: ["PolicySections", "VerticalSettings"],
    accessibility: ["role=tablist / tab / tabpanel with aria-selected", "Arrow keys move between tabs; Tab key moves into the panel"],
    do: ["Keep tab labels short and parallel"],
    dont: ["Do not use tabs for steps in a flow — use a stepper"],
    dependencies: [],
    props: [
      prop("tabs", "array", { required: true, description: "Non-empty list of tab labels." }),
      prop("activeId", "string", { required: true, description: "Label of the selected tab; must exist in tabs." }),
      prop("orientation", "enum", { options: ["horizontal", "vertical"], default: "horizontal" }),
    ],
  },
  {
    id: "accordion", name: "Accordion", category: "Navigation", status: "Beta", version: "0.8.0",
    usageCount: 9, updated: "2026-12-14",
    description: "Expandable sections for FAQs and policy detail groups.",
    variants: ["single-open", "multi-open"],
    states: ["collapsed", "expanded", "focus"],
    stories: ["FaqList", "MultiOpen"],
    accessibility: ["Header is a real button with aria-expanded and aria-controls", "Panel is labelled by its header"],
    do: ["Write headers as questions users actually ask"],
    dont: ["Do not hide required form fields inside a collapsed panel"],
    dependencies: [],
    props: [
      prop("items", "array", { required: true, description: "Non-empty list of section headings." }),
      prop("allowMultiple", "boolean", { default: false }),
    ],
  },
  {
    id: "pagination", name: "Pagination", category: "Navigation", status: "Stable", version: "1.5.0",
    usageCount: 21, updated: "2026-11-15",
    description: "Page controls for long lists such as documents, activity and search results.",
    variants: ["default", "compact"],
    states: ["current page", "disabled prev/next at the ends"],
    stories: ["FirstPage", "MiddlePage", "LastPage"],
    accessibility: ["nav with aria-label='Pagination'", "Current page uses aria-current=page", "Prev/Next are disabled (not removed) at the ends"],
    do: ["Show 'Page 2 of 5' as text next to the controls"],
    dont: ["Do not reset scroll position without moving focus to the list heading"],
    dependencies: ["button"],
    props: [
      prop("page", "number", { required: true, description: "Current page, starting at 1." }),
      prop("totalPages", "number", { required: true }),
      prop("compact", "boolean", { default: false }),
    ],
  },
  {
    id: "progress-bar", name: "ProgressBar", category: "Feedback", status: "Stable", version: "1.4.0",
    usageCount: 16, updated: "2026-11-10",
    description: "Determinate progress for uploads, onboarding steps and savings goals.",
    variants: ["default", "success"],
    states: ["in progress", "complete"],
    stories: ["Uploading", "GoalProgress", "Complete"],
    accessibility: ["role=progressbar with aria-valuenow/min/max", "Percentage is also shown as text"],
    do: ["Label what is progressing: 'Document upload'"],
    dont: ["Do not use for unknown-duration waits — use a spinner with status text"],
    dependencies: [],
    props: [
      prop("label", "string", { required: true }),
      prop("value", "number", { required: true, description: "Current value, 0 to max." }),
      prop("max", "number", { default: 100 }),
    ],
  },
  {
    id: "modal", name: "Modal", category: "Feedback", status: "Beta", version: "0.9.5",
    usageCount: 14, updated: "2026-12-15", childrenProp: "title",
    description: "Focused dialog for confirmations such as cancelling a payment or deleting a beneficiary.",
    variants: ["default", "danger-confirm"],
    states: ["open", "closed"],
    stories: ["CancelPayment", "DeleteBeneficiary"],
    accessibility: ["role=dialog with aria-modal and labelledby the title", "Focus is trapped while open and returned to the trigger on close", "Escape closes; backdrop click is optional, never the only way out"],
    do: ["Name the consequence in the title: 'Cancel this payment?'"],
    dont: ["Do not open a modal from inside another modal"],
    dependencies: ["button"],
    props: [
      prop("title", "string", { required: true, description: "Dialog heading (rendered as children)." }),
      prop("open", "boolean", { required: true }),
      prop("closeOnBackdrop", "boolean", { default: true }),
    ],
  },
  {
    id: "legacy-date-picker", name: "LegacyDatePicker", category: "Forms", status: "Deprecated", version: "0.6.0",
    usageCount: 3, updated: "2026-08-01", replacedBy: "text-input",
    description: "Old calendar-only date field. Deprecated: typed dates with a hint tested better and work with assistive tech.",
    variants: ["default"],
    states: ["default", "disabled"],
    stories: ["DeprecatedExample"],
    accessibility: ["Calendar grid was hard to use with a keyboard — the reason it is deprecated"],
    do: ["Migrate to TextInput with a date hint and validation"],
    dont: ["Do not use in new screens"],
    dependencies: [],
    props: [
      prop("label", "string", { required: true }),
      prop("format", "enum", { options: ["MM/DD/YYYY", "YYYY-MM-DD"], default: "MM/DD/YYYY" }),
    ],
  },
];

const CATEGORIES = [...new Set(COMPONENTS.map((c) => c.category))].sort();
const STATUSES = ["Stable", "Beta", "Deprecated"];
const SORTS = ["name", "usage", "updated"];

const byId = (id) => COMPONENTS.find((c) => c.id === id) || null;

/* ---------- contrast (WCAG relative luminance) ---------- */
function parseHex(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function luminance([r, g, b]) {
  const f = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastRatio(fgHex, bgHex) {
  const fg = parseHex(fgHex);
  const bg = parseHex(bgHex);
  if (!fg || !bg) return null;
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}
function tokenValue(name) {
  const t = TOKENS.colors.find((c) => c.name === name);
  return t ? t.value : null;
}
function checkContrast(foreground, background) {
  // Accept token names ("color.ink") or raw hex ("#16130e").
  const fgHex = tokenValue(foreground) || foreground;
  const bgHex = tokenValue(background) || background;
  const ratio = contrastRatio(fgHex, bgHex);
  if (ratio === null) {
    return { ok: false, errors: { color: "Use a color token name (e.g. color.ink) or a #rrggbb hex value." } };
  }
  return {
    ok: true,
    foreground, background, foregroundHex: fgHex, backgroundHex: bgHex, ratio,
    aaNormal: ratio >= 4.5, aaLarge: ratio >= 3, aaaNormal: ratio >= 7, aaaLarge: ratio >= 4.5,
  };
}
function contrastReport() {
  return CONTRAST_PAIRS.map((p) => ({ ...p, ...checkContrast(p.foreground, p.background) }));
}

/* ---------- catalog queries ---------- */
function listComponents(query = {}) {
  const errors = {};
  const { category, status, q, sort = "name" } = query;
  if (category && !CATEGORIES.includes(category)) errors.category = `Unknown category. Use one of: ${CATEGORIES.join(", ")}.`;
  if (status && !STATUSES.includes(status)) errors.status = `Unknown status. Use one of: ${STATUSES.join(", ")}.`;
  if (!SORTS.includes(sort)) errors.sort = `Unknown sort. Use one of: ${SORTS.join(", ")}.`;
  if (Object.keys(errors).length) return { ok: false, errors };

  let results = COMPONENTS.filter(
    (c) =>
      (!category || c.category === category) &&
      (!status || c.status === status) &&
      (!q || `${c.name} ${c.description} ${c.category}`.toLowerCase().includes(String(q).toLowerCase()))
  );
  if (sort === "usage") results = [...results].sort((a, b) => b.usageCount - a.usageCount);
  else if (sort === "updated") results = [...results].sort((a, b) => b.updated.localeCompare(a.updated));
  else results = [...results].sort((a, b) => a.name.localeCompare(b.name));
  return { ok: true, total: results.length, results };
}

function getComponent(id) {
  const component = byId(id);
  if (!component) return null;
  const related = COMPONENTS.filter((c) => c.id !== id && c.category === component.category)
    .map((c) => ({ id: c.id, name: c.name, status: c.status }));
  const dependencies = component.dependencies.map((d) => {
    const dep = byId(d);
    return dep ? { id: dep.id, name: dep.name, status: dep.status } : { id: d, name: d, status: "Unknown" };
  });
  const replacedBy = component.replacedBy ? byId(component.replacedBy) : null;
  return {
    ...component,
    related,
    dependencyDetails: dependencies,
    ...(replacedBy ? { replacedByName: replacedBy.name } : {}),
  };
}

/* ---------- prop validation + snippet (the playground) ---------- */
function typeOk(type, value) {
  if (type === "string" || type === "enum") return typeof value === "string";
  if (type === "boolean") return typeof value === "boolean";
  if (type === "number") return typeof value === "number" && Number.isFinite(value);
  if (type === "array") return Array.isArray(value);
  return true;
}

function validateProps(componentId, props = {}) {
  const component = byId(componentId);
  if (!component) return { ok: false, errors: { component: `Unknown component '${componentId}'.` }, warnings: [] };
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    return { ok: false, errors: { props: "Props must be an object." }, warnings: [] };
  }
  const errors = {};
  const warnings = [];
  const known = new Map(component.props.map((p) => [p.name, p]));

  for (const key of Object.keys(props)) {
    if (!known.has(key)) errors[key] = `${component.name} has no prop named '${key}'.`;
  }
  for (const p of component.props) {
    const value = props[p.name];
    if (value === undefined) {
      if (p.required) errors[p.name] = `${p.name} is required.`;
      continue;
    }
    if (!typeOk(p.type, value)) {
      errors[p.name] = `${p.name} must be ${p.type === "array" ? "an array" : `a ${p.type}`}.`;
      continue;
    }
    if (p.type === "enum" && !p.options.includes(value)) {
      errors[p.name] = `${p.name} must be one of: ${p.options.join(", ")}.`;
    }
    if (p.type === "string" && p.required && value.trim() === "") {
      errors[p.name] = `${p.name} must not be empty.`;
    }
    if (p.type === "array" && p.required && value.length === 0) {
      errors[p.name] = `${p.name} must not be an empty array.`;
    }
  }

  // Component-specific rules — the judgments a design system encodes.
  if (component.id === "progress-bar" && typeof props.value === "number") {
    const max = typeof props.max === "number" ? props.max : 100;
    if (max <= 0) errors.max = "max must be greater than 0.";
    else if (props.value < 0 || props.value > max) errors.value = `value must be between 0 and max (${max}).`;
  }
  if (component.id === "pagination" && typeof props.page === "number" && typeof props.totalPages === "number") {
    if (!Number.isInteger(props.page) || props.page < 1) errors.page = "page must be a whole number starting at 1.";
    if (!Number.isInteger(props.totalPages) || props.totalPages < 1) errors.totalPages = "totalPages must be a whole number of at least 1.";
    else if (props.page > props.totalPages) errors.page = `page (${props.page}) cannot exceed totalPages (${props.totalPages}).`;
  }
  if (component.id === "tabs" && Array.isArray(props.tabs) && typeof props.activeId === "string") {
    if (!props.tabs.includes(props.activeId)) errors.activeId = "activeId must match one of the tab labels.";
  }
  if (component.id === "select" && Array.isArray(props.options) && typeof props.value === "string" && props.value !== "") {
    if (!props.options.includes(props.value)) errors.value = "value must match one of the options.";
  }
  if (component.id === "button" && props.loading && props.disabled) {
    warnings.push("loading + disabled together: prefer loading alone so the button keeps aria-busy semantics.");
  }
  if (component.id === "text-input" && props.hint && props.error) {
    warnings.push("hint and error are both set: the error replaces the hint visually, so keep the hint short.");
  }
  if (component.status === "Deprecated") {
    const replacement = component.replacedBy ? byId(component.replacedBy) : null;
    warnings.push(`${component.name} is deprecated${replacement ? ` — use ${replacement.name} instead` : ""}.`);
  }
  if (component.status === "Beta") {
    warnings.push(`${component.name} is Beta (v${component.version}): its API may still change.`);
  }
  return { ok: Object.keys(errors).length === 0, errors, warnings };
}

const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function generateSnippet(componentId, props = {}) {
  const validation = validateProps(componentId, props);
  if (!validation.ok) return { ok: false, errors: validation.errors, warnings: validation.warnings };
  const component = byId(componentId);
  const attrs = [];
  let children = null;
  for (const p of component.props) {
    const value = props[p.name];
    if (value === undefined) continue;
    if (p.name === component.childrenProp) { children = String(value); continue; }
    if (p.default !== undefined && value === p.default) continue; // omit defaults: cleaner code
    if (p.type === "boolean") { if (value) attrs.push(p.name); }
    else if (p.type === "number") attrs.push(`${p.name}={${value}}`);
    else if (p.type === "array") attrs.push(`${p.name}={${JSON.stringify(value)}}`);
    else attrs.push(`${p.name}="${escAttr(value)}"`);
  }
  const open = attrs.length ? `<${component.name} ${attrs.join(" ")}` : `<${component.name}`;
  const snippet = children !== null
    ? `${open}>${escAttr(children)}</${component.name}>`
    : `${open} />`;
  return { ok: true, snippet, warnings: validation.warnings };
}

/* ---------- library audit ---------- */
function audit() {
  const byCategory = {};
  const byStatus = {};
  for (const c of COMPONENTS) {
    byCategory[c.category] = (byCategory[c.category] || 0) + 1;
    byStatus[c.status] = (byStatus[c.status] || 0) + 1;
  }
  const pairs = contrastReport();
  return {
    totalComponents: COMPONENTS.length,
    byCategory,
    byStatus,
    stablePercent: Math.round(((byStatus.Stable || 0) / COMPONENTS.length) * 1000) / 10,
    totalUsage: COMPONENTS.reduce((sum, c) => sum + c.usageCount, 0),
    mostUsed: [...COMPONENTS].sort((a, b) => b.usageCount - a.usageCount)[0].name,
    betaComponents: COMPONENTS.filter((c) => c.status === "Beta").map((c) => c.name),
    deprecatedStillUsed: COMPONENTS.filter((c) => c.status === "Deprecated" && c.usageCount > 0)
      .map((c) => ({ name: c.name, usageCount: c.usageCount, replacedBy: c.replacedBy })),
    missingAccessibilityNotes: COMPONENTS.filter((c) => !c.accessibility.length).map((c) => c.name),
    totalStories: COMPONENTS.reduce((sum, c) => sum + c.stories.length, 0),
    tokenCounts: {
      colors: TOKENS.colors.length,
      spacing: TOKENS.spacing.length,
      radius: TOKENS.radius.length,
      typography: TOKENS.typography.length,
    },
    contrastPairs: pairs.length,
    contrastPairsPassingAA: pairs.filter((p) => p.aaNormal).length,
  };
}

function meta() {
  return {
    categories: CATEGORIES,
    statuses: STATUSES,
    sorts: SORTS,
    audit: audit(),
  };
}

module.exports = {
  TOKENS, CONTRAST_PAIRS, COMPONENTS, CATEGORIES, STATUSES, SORTS,
  listComponents, getComponent, validateProps, generateSnippet,
  contrastRatio, checkContrast, contrastReport, audit, meta,
};
