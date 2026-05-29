#!/usr/bin/env node

const fs = require("fs");
const os = require("os");
const path = require("path");
const {spawnSync} = require("child_process");

const root = path.resolve(__dirname, "..");
const treeSitter = path.join(root, "node_modules", ".bin", "tree-sitter");
const tmpRoot = path.join(root, ".tmp", "practical-coverage");
const treeSitterHome = path.join(root, ".tmp", "tree-sitter-home");
const skippedDirectories = new Set([
  ".git",
  ".imba-cache",
  ".next",
  ".wireit",
  "build",
  "coverage",
  "dist",
  "node_modules",
  "target",
]);

function parseArguments(argv) {
  const options = {
    details: false,
    minCoverage: Number(process.env.IMBA_PRACTICAL_COVERAGE_MIN || 80),
    optional: false,
    targets: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--min") {
      options.minCoverage = Number(argv[++i]);
    } else if (arg === "--details") {
      options.details = true;
    } else if (arg === "--optional") {
      options.optional = true;
    } else {
      options.targets.push(path.resolve(process.cwd(), arg));
    }
  }

  if (!Number.isFinite(options.minCoverage) || options.minCoverage < 0 || options.minCoverage > 100) {
    throw new Error("--min must be a number from 0 to 100");
  }

  if (options.targets.length === 0) {
    options.targets = [
      path.resolve(root, "../scrimba-next"),
      path.resolve(root, "../op"),
    ];
  }

  return options;
}

function targetName(target) {
  const name = path.basename(target);
  const parent = path.basename(path.dirname(target));
  return parent === "scrimba" ? name : `${parent}/${name}`;
}

function walkImbaFiles(directory, files = []) {
  for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
    if (entry.name.startsWith(".") && skippedDirectories.has(entry.name)) continue;

    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!skippedDirectories.has(entry.name)) {
        walkImbaFiles(fullPath, files);
      }
    } else if (entry.isFile() && entry.name.endsWith(".imba")) {
      files.push(fullPath);
    }
  }

  return files;
}

function runTreeSitter(args) {
  fs.mkdirSync(treeSitterHome, {recursive: true});

  return spawnSync(treeSitter, args, {
    cwd: root,
    encoding: "utf8",
    env: {
      ...process.env,
      HOME: treeSitterHome,
    },
    maxBuffer: 32 * 1024 * 1024,
  });
}

function resetTreeSitterCache() {
  fs.rmSync(path.join(treeSitterHome, ".tree-sitter", "bin", "imba.so"), {force: true});
}

function parseStat(output) {
  const match = output.match(
    /Total parses:\s+(\d+);\s+successful parses:\s+(\d+);\s+failed parses:\s+(\d+);\s+success percentage:\s+([\d.]+)%/
  );
  if (!match) return null;

  return {
    total: Number(match[1]),
    successful: Number(match[2]),
    failed: Number(match[3]),
    percentage: Number(match[4]),
  };
}

function parseFiles(files, label) {
  fs.mkdirSync(tmpRoot, {recursive: true});
  const pathsFile = path.join(tmpRoot, `${label.replace(/[^a-z0-9._-]+/gi, "_")}.paths`);
  fs.writeFileSync(pathsFile, `${files.join(os.EOL)}${os.EOL}`);

  const result = runTreeSitter(["parse", "--quiet", "--stat", "--paths", pathsFile]);
  const output = `${result.stdout}${result.stderr}`;
  const stat = parseStat(output);
  if (!stat) {
    throw new Error(`Could not parse tree-sitter stats for ${label}:\n${output}`);
  }

  return stat;
}

function findFailedFiles(files) {
  const failed = [];
  for (const file of files) {
    const stat = parseFiles([file], "single");
    if (stat.failed > 0) {
      failed.push(file);
    }
  }

  return failed;
}

function bytesFor(files) {
  return files.reduce((sum, file) => sum + fs.statSync(file).size, 0);
}

function failedFileSummaries(files) {
  return files
    .map((file) => ({
      file,
      bytes: fs.statSync(file).size,
    }))
    .sort((a, b) => b.bytes - a.bytes || a.file.localeCompare(b.file));
}

function formatPercentage(value) {
  return `${value.toFixed(2)}%`;
}

function main() {
  const options = parseArguments(process.argv.slice(2));
  const summaries = [];
  const failures = [];
  resetTreeSitterCache();

  for (const target of options.targets) {
    const label = targetName(target);
    if (!fs.existsSync(target)) {
      const message = `${label}: skipped missing target ${target}`;
      if (options.optional) {
        console.log(message);
        continue;
      }
      failures.push(message);
      continue;
    }

    const files = walkImbaFiles(target).sort();
    if (files.length === 0) {
      console.log(`${label}: no .imba files found`);
      continue;
    }

    const stat = parseFiles(files, label);
    const failedFiles = options.details && stat.failed > 0 ? findFailedFiles(files) : [];
    const totalBytes = bytesFor(files);
    const failedFilesBySize = failedFileSummaries(failedFiles);
    const failedBytes = failedFilesBySize.reduce((sum, item) => sum + item.bytes, 0);
    const byteCoverage = options.details && totalBytes > 0 ? ((totalBytes - failedBytes) / totalBytes) * 100 : null;

    summaries.push({
      label,
      target,
      files,
      stat,
      failedFiles,
      failedFilesBySize,
      totalBytes,
      failedBytes,
      fileCoverage: stat.percentage,
      byteCoverage,
    });

    if (stat.percentage < options.minCoverage) {
      failures.push(
        `${label}: file coverage ${formatPercentage(stat.percentage)} is below ${formatPercentage(options.minCoverage)}`
      );
    }
    if (byteCoverage !== null && byteCoverage < options.minCoverage) {
      failures.push(
        `${label}: byte coverage ${formatPercentage(byteCoverage)} is below ${formatPercentage(options.minCoverage)}`
      );
    }
  }

  for (const summary of summaries) {
    console.log(`${summary.label}:`);
    console.log(`  target: ${summary.target}`);
    console.log(`  files: ${summary.files.length}`);
    console.log(`  parse success: ${summary.stat.successful}/${summary.stat.total} (${formatPercentage(summary.fileCoverage)})`);
    if (summary.byteCoverage === null) {
      console.log("  byte coverage: not measured; rerun with --details");
    } else {
      console.log(`  byte coverage: ${formatPercentage(summary.byteCoverage)} (${summary.totalBytes - summary.failedBytes}/${summary.totalBytes} bytes)`);
    }
    if (summary.failedFiles.length > 0) {
      console.log("  largest failed files:");
      for (const item of summary.failedFilesBySize.slice(0, 20)) {
        console.log(`    ${item.bytes}  ${item.file}`);
      }
      if (summary.failedFiles.length > 20) {
        console.log(`    ... ${summary.failedFiles.length - 20} more`);
      }
    }
  }

  if (failures.length > 0) {
    console.error("\nPractical coverage check failed:");
    for (const failure of failures) {
      console.error(`- ${failure}`);
    }
    process.exit(1);
  }
}

main();
