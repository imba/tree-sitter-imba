#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const parserPath = path.join(root, "src", "parser.c");
const parser = fs.readFileSync(parserPath, "utf8");

function readDefine(name) {
  const match = parser.match(new RegExp(`#define\\s+${name}\\s+(\\d+)`));
  if (!match) {
    throw new Error(`Could not find ${name} in ${parserPath}`);
  }

  return Number(match[1]);
}

const metrics = {
  parserBytes: fs.statSync(parserPath).size,
  stateCount: readDefine("STATE_COUNT"),
  largeStateCount: readDefine("LARGE_STATE_COUNT"),
  symbolCount: readDefine("SYMBOL_COUNT"),
  tokenCount: readDefine("TOKEN_COUNT"),
};

const wasmPath = path.join(root, "tree-sitter-imba.wasm");
if (fs.existsSync(wasmPath)) {
  metrics.wasmBytes = fs.statSync(wasmPath).size;
}

const baseline = {
  parserBytes: 14319149,
  stateCount: 7343,
  largeStateCount: 2700,
  symbolCount: 387,
  tokenCount: 190,
  wasmBytes: 2886871,
};

const budgetMultiplier = 1.4;
const wasmArtifactSlack = 64 * 1024;
const limits = Object.fromEntries(
  Object.entries(baseline).map(([name, value]) => [
    name,
    Math.ceil(value * budgetMultiplier) + (name === "wasmBytes" ? wasmArtifactSlack : 0),
  ])
);

const failures = [];

for (const [name, limit] of Object.entries(limits)) {
  if (metrics[name] > limit) {
    failures.push(`${name}=${metrics[name]} exceeds limit ${limit}`);
  }
}

function formatMetric(name, value) {
  const limit = limits[name];
  if (!limit) return `${name}: ${value}`;

  const used = ((value / limit) * 100).toFixed(2);
  const headroom = limit - value;
  return `${name}: ${value} / ${limit} (${used}%, headroom ${headroom})`;
}

for (const [name, value] of Object.entries(metrics)) {
  console.log(formatMetric(name, value));
}

if (failures.length > 0) {
  console.error("\nParser metrics regressed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}
