#!/usr/bin/env node
// Validate workflows/ux-ui/workflow.json (generic template) against the workspace.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const wf = JSON.parse(readFileSync(join(root, "workflows/ux-ui/workflow.json"), "utf8"));
const reg = JSON.parse(readFileSync(join(root, "workflows/ux-ui/registry.json"), "utf8"));
const roles = Object.fromEntries(reg.roles.map((r) => [r.id, r]));

const errors = [];
const warnings = [];

const agentDir = join(root, ".opencode/agents");
const agents = existsSync(agentDir)
  ? readdirSync(agentDir).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""))
  : [];

const skillRoot = join(root, ".opencode/skills");
const skills = new Set();
function walkSkills(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkSkills(p);
    else if (e.name === "SKILL.md") skills.add(p.split(/[\\/]/).slice(-2)[0]);
  }
}
if (existsSync(skillRoot)) walkSkills(skillRoot);

const STATUS = new Set(wf.artifact_statuses || []);
const ids = new Set();
for (const n of wf.nodes) {
  if (ids.has(n.id)) errors.push(`duplicate node id: ${n.id}`);
  ids.add(n.id);
}
const phaseIds = new Set((wf.phases || []).map((p) => p.id));

for (const n of wf.nodes) {
  const where = `${n.id} (${n.name})`;
  if (!phaseIds.has(n.phase)) errors.push(`${where}: unknown phase ${n.phase}`);
  if (!["agent", "condition", "approval", "start"].includes(n.type)) errors.push(`${where}: invalid type ${n.type}`);

  if (n.agent !== "user" && !agents.includes(n.agent)) errors.push(`${where}: agent not found: ${n.agent}`);
  if (!n.role) errors.push(`${where}: missing role (Configuration Required)`);
  else {
    const role = roles[n.role];
    if (!role) errors.push(`${where}: role not in registry: ${n.role}`);
    else if (n.agent !== "user" && !role.agents.includes(n.agent)) errors.push(`${where}: agent ${n.agent} not allowed by role ${n.role}`);
    if (role && !/^#[0-9A-Fa-f]{6}$/.test(role.color)) errors.push(`${where}: role ${n.role} invalid color`);
  }

  for (const s of n.skills || []) if (!skills.has(s)) errors.push(`${where}: skill not found: ${s}`);

  const inp = n.inputs || {};
  if (!Array.isArray(inp.required) || !inp.required.length) errors.push(`${where}: missing inputs.required`);
  const out = n.outputs || {};
  if (!Array.isArray(out.deliverables) || !out.deliverables.length) errors.push(`${where}: missing outputs.deliverables`);
  if (!Array.isArray(n.success_criteria) || !n.success_criteria.length) errors.push(`${where}: missing success_criteria`);

  if (n.type === "condition") {
    if (!n.pass) errors.push(`${where}: gate missing pass target`);
    if (n.pass && !ids.has(n.pass)) errors.push(`${where}: pass target unknown ${n.pass}`);
    if (!n.failure_route) errors.push(`${where}: gate missing failure_route`);
  }
  if (n.type === "approval") {
    if (n.checkpoint !== true) warnings.push(`${where}: approval node not marked checkpoint`);
    if (!n.on_approved) errors.push(`${where}: approval missing on_approved`);
    else if (n.on_approved !== "END" && !ids.has(n.on_approved)) errors.push(`${where}: on_approved unknown ${n.on_approved}`);
    if (!n.failure_route) errors.push(`${where}: approval missing failure_route`);
  }
  if (n.type === "start" && !n.next) errors.push(`${where}: start node missing next`);
  if (n.type === "agent" && !n.next) errors.push(`${where}: agent node missing next`);
  if (n.next && n.next !== "END" && !ids.has(n.next)) errors.push(`${where}: next unknown ${n.next}`);

  if (n.optional) {
    if (!n.skip_to) errors.push(`${where}: optional node missing skip_to`);
    else if (!ids.has(n.skip_to)) errors.push(`${where}: skip_to unknown ${n.skip_to}`);
  }

  const fr = n.failure_route;
  if (fr) {
    if (fr.to && fr.to !== "END" && !ids.has(fr.to)) errors.push(`${where}: failure_route.to unknown ${fr.to}`);
    if (!Number.isInteger(fr.max_attempts) || fr.max_attempts < 1 || fr.max_attempts > 3) {
      errors.push(`${where}: failure_route.max_attempts must be 1..3 (got ${fr.max_attempts})`);
    }
    if (fr.then_to && !ids.has(fr.then_to)) errors.push(`${where}: failure_route.then_to unknown ${fr.then_to}`);
    for (const r of fr.rules || []) if (r.to && !ids.has(r.to)) errors.push(`${where}: failure_route.rules target unknown ${r.to}`);
  }
}

// edges
const adj = new Map();
const push = (a, b) => { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b); };
for (const e of wf.edges || []) {
  if (e.from !== "END" && !ids.has(e.from)) errors.push(`edge from unknown node: ${e.from}`);
  if (e.to !== "END" && !ids.has(e.to)) errors.push(`edge to unknown node: ${e.to}`);
  push(e.from, e.to);
}
for (const n of wf.nodes) {
  if (n.next) push(n.id, n.next);
  if (n.pass) push(n.id, n.pass);
  if (n.on_approved) push(n.id, n.on_approved);
  if (n.failure_route?.to) push(n.id, n.failure_route.to);
  if (n.failure_route?.then_to) push(n.id, n.failure_route.then_to);
  if (n.skip_to) push(n.id, n.skip_to);
}

// reachability
const entry = wf.entry || wf.start;
if (!entry || !ids.has(entry)) errors.push(`entry node not found: ${entry}`);
const seen = new Set([entry]);
const queue = [entry];
while (queue.length) {
  const cur = queue.shift();
  for (const nxt of adj.get(cur) || []) if (!seen.has(nxt) && nxt !== "END") { seen.add(nxt); queue.push(nxt); }
}
for (const n of wf.nodes) if (!seen.has(n.id)) errors.push(`unreachable node from entry: ${n.id}`);

// terminal
const term = wf.nodes.find((n) => n.id === wf.terminal);
if (!term) errors.push(`terminal node not found: ${wf.terminal}`);
else {
  if (term.type !== "approval") errors.push(`terminal must be approval (got ${term.type})`);
  if (!(wf.edges || []).some((e) => e.from === term.id && e.to === "END")) errors.push("terminal has no APPROVED → END edge");
}

// checkpoints H1..H7
const checkpoints = wf.nodes.filter((n) => n.checkpoint);
const missingH = [];
// H3 có thể tách thành H3a/H3b (duyệt sitemap và duyệt flows riêng).
for (let i = 1; i <= 7; i++) if (!checkpoints.some((n) => new RegExp(`^H${i}[a-z]?\\b`).test(n.name))) missingH.push(`H${i}`);
if (missingH.length) warnings.push(`missing human checkpoint(s): ${missingH.join(", ")}`);

// orchestration guard — chống ghi đè workflow.json bằng bản cũ (đã xảy ra: v2.2.0 → v2.0.0)
const REQUIRED_NODES = {
  intake: "cổng vào bắt buộc — rules/orchestration.md §0",
  sitemap: "sitemap tách riêng (P02-05a)",
  "qa-sitemap": "QA sitemap trước H3a",
  h3a: "human checkpoint duyệt sitemap",
  flows: "user flows tách riêng (P02-05d)",
  h3b: "human checkpoint duyệt flows",
};
const missingRequired = Object.keys(REQUIRED_NODES).filter((id) => !wf.nodes.some((n) => n.id === id));
if (missingRequired.length) {
  errors.push(`thiếu node điều phối (workflow bị ghi đè bằng bản cũ?): ${missingRequired.map((id) => `${id} — ${REQUIRED_NODES[id]}`).join("; ")}`);
}
if (!wf.entry_rule) errors.push("entry_rule missing — mọi prompt phải qua node intake");
const startNode = wf.nodes.find((n) => n.id === "start");
if (startNode && startNode.next !== "intake") errors.push(`start.next phải là intake (đang là ${startNode.next})`);

// artifact statuses referenced anywhere
const statusBlob = JSON.stringify(wf);
for (const s of STATUS) if (!statusBlob.includes(s)) warnings.push(`artifact status unused: ${s}`);

// report
const ok = errors.length === 0;
const report = {
  ok,
  workflow: `${wf.id} v${wf.version}`,
  counts: {
    nodes: wf.nodes.length, edges: (wf.edges || []).length, phases: wf.phases.length,
    checkpoints: checkpoints.length, optional: wf.nodes.filter((n) => n.optional || n.conditional).length,
    agents: agents.length, skills: skills.size,
  },
  errors, warnings,
};

if (process.argv.includes("--json")) console.log(JSON.stringify(report, null, 2));
else {
  console.log(`workflow ${report.workflow} — ${ok ? "VALID" : "INVALID"}`);
  console.log(`nodes ${report.counts.nodes} · edges ${report.counts.edges} · phases ${report.counts.phases} · checkpoints ${report.counts.checkpoints} · optional ${report.counts.optional}`);
  if (errors.length) { console.log("\nERRORS:"); errors.forEach((e) => console.log(" - " + e)); }
  if (warnings.length) { console.log("\nWARNINGS:"); warnings.forEach((w) => console.log(" - " + w)); }
  if (ok) console.log("\nGeneric template valid: entry → H1..H7 → END, agents/skills exist, gates and caps sound.");
}
process.exit(ok ? 0 : 1);
