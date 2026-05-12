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

const limits = {
  parserBytes: 2 * 1024 * 1024,
  stateCount: 2200,
  largeStateCount: 80,
};

const failures = [];

for (const [name, limit] of Object.entries(limits)) {
  if (metrics[name] > limit) {
    failures.push(`${name}=${metrics[name]} exceeds limit ${limit}`);
  }
}

for (const [name, value] of Object.entries(metrics)) {
  console.log(`${name}: ${value}`);
}

if (failures.length > 0) {
  console.error("\nParser metrics regressed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}
