"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const lib = require("../lib/designSystem");

test("catalog has 14 components: 10 Stable, 3 Beta, 1 Deprecated", () => {
  const a = lib.audit();
  assert.equal(a.totalComponents, 14);
  assert.deepEqual(a.byStatus, { Stable: 10, Beta: 3, Deprecated: 1 });
  assert.equal(a.stablePercent, 71.4);
  assert.equal(a.mostUsed, "Button");
  assert.deepEqual(a.missingAccessibilityNotes, []);
});

test("every component documents props, stories and accessibility notes", () => {
  for (const c of lib.COMPONENTS) {
    assert.ok(c.props.length >= 2, c.name);
    assert.ok(c.stories.length >= 1, c.name);
    assert.ok(c.accessibility.length >= 1, c.name);
    assert.ok(c.do.length >= 1 && c.dont.length >= 1, c.name);
  }
  assert.equal(lib.audit().totalStories, 38);
});

test("deprecated component is still used and names its replacement", () => {
  assert.deepEqual(lib.audit().deprecatedStillUsed, [
    { name: "LegacyDatePicker", usageCount: 3, replacedBy: "text-input" },
  ]);
  assert.equal(lib.getComponent("legacy-date-picker").replacedByName, "TextInput");
});

test("filters by category and status, searches, and sorts by usage", () => {
  assert.equal(lib.listComponents({ category: "Forms" }).total, 5);
  assert.equal(lib.listComponents({ status: "Beta" }).total, 3);
  assert.equal(lib.listComponents({ q: "claim" }).results.some((c) => c.id === "status-badge"), true);
  const byUsage = lib.listComponents({ sort: "usage" }).results;
  assert.equal(byUsage[0].name, "Button");
  assert.equal(byUsage[byUsage.length - 1].name, "LegacyDatePicker");
});

test("invalid filter values return per-field errors", () => {
  const result = lib.listComponents({ category: "Nope", status: "Old", sort: "random" });
  assert.equal(result.ok, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ["category", "sort", "status"]);
});

test("detail view links related components and dependencies", () => {
  const modal = lib.getComponent("modal");
  assert.deepEqual(modal.dependencyDetails, [{ id: "button", name: "Button", status: "Stable" }]);
  assert.ok(modal.related.some((c) => c.id === "alert"));
  assert.equal(lib.getComponent("nope"), null);
});

test("all promised token contrast pairs pass WCAG AA for normal text", () => {
  const pairs = lib.contrastReport();
  assert.equal(pairs.length, 10);
  assert.equal(lib.audit().contrastPairsPassingAA, 10);
  for (const p of pairs) assert.ok(p.ratio >= 4.5, `${p.foreground} on ${p.background} = ${p.ratio}`);
});

test("contrast checker works with token names and raw hex, rejects junk", () => {
  const byToken = lib.checkContrast("color.surface", "color.brand");
  assert.equal(byToken.ok, true);
  assert.ok(byToken.aaNormal);
  assert.equal(lib.checkContrast("#000000", "#ffffff").ratio, 21);
  assert.equal(lib.checkContrast("red-ish", "#ffffff").ok, false);
  // Border token is non-text: it must NOT pass as body text on paper.
  assert.equal(lib.checkContrast("color.border", "color.paper").aaNormal, false);
});

test("prop validation catches missing required, bad enum, wrong type, unknown prop", () => {
  const result = lib.validateProps("button", { variant: "shiny", disabled: "yes", colour: "red" });
  assert.equal(result.ok, false);
  assert.match(result.errors.label, /required/);
  assert.match(result.errors.variant, /primary, secondary, ghost, danger/);
  assert.match(result.errors.disabled, /boolean/);
  assert.match(result.errors.colour, /no prop/);
});

test("component rules: progress range, pagination bounds, tab and select membership", () => {
  assert.match(lib.validateProps("progress-bar", { label: "Upload", value: 120 }).errors.value, /between 0 and max/);
  assert.equal(lib.validateProps("progress-bar", { label: "Upload", value: 40, max: 50 }).ok, true);
  assert.match(lib.validateProps("pagination", { page: 6, totalPages: 5 }).errors.page, /cannot exceed/);
  assert.match(lib.validateProps("tabs", { tabs: ["Overview"], activeId: "Payments" }).errors.activeId, /match one/);
  assert.match(lib.validateProps("select", { label: "Product", options: ["Term Life"], value: "Annuity" }).errors.value, /match one/);
  assert.match(lib.validateProps("select", { label: "Product", options: [] }).errors.options, /empty/);
});

test("warnings flag beta, deprecated, and awkward prop combinations", () => {
  assert.match(lib.validateProps("switch", { label: "Emails" }).warnings[0], /Beta/);
  assert.match(lib.validateProps("legacy-date-picker", { label: "DOB" }).warnings[0], /use TextInput/);
  assert.match(
    lib.validateProps("button", { label: "Pay", loading: true, disabled: true }).warnings[0],
    /aria-busy/
  );
});

test("snippet generation omits defaults, uses children, escapes quotes", () => {
  assert.equal(
    lib.generateSnippet("button", { label: "Pay premium", variant: "primary", size: "md" }).snippet,
    "<Button>Pay premium</Button>"
  );
  assert.equal(
    lib.generateSnippet("button", { label: "Delete beneficiary", variant: "danger", loading: true }).snippet,
    '<Button variant="danger" loading>Delete beneficiary</Button>'
  );
  assert.equal(
    lib.generateSnippet("pagination", { page: 2, totalPages: 5 }).snippet,
    "<Pagination page={2} totalPages={5} />"
  );
  assert.match(lib.generateSnippet("button", { label: 'Say "hi"' }).snippet, /Say &quot;hi&quot;/);
});

test("snippet generation refuses invalid props instead of emitting broken code", () => {
  const result = lib.generateSnippet("progress-bar", { label: "Upload", value: 999 });
  assert.equal(result.ok, false);
  assert.ok(result.errors.value);
  assert.equal(result.snippet, undefined);
});

test("token scales are complete and ordered", () => {
  assert.equal(lib.TOKENS.colors.length, 10);
  assert.deepEqual(lib.TOKENS.spacing.map((s) => s.px), [4, 8, 12, 16, 24, 32, 48]);
  assert.equal(lib.TOKENS.typography.filter((t) => t.largeText).length, 2);
});
