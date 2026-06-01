#!/usr/bin/env node

const fs = require("fs");
const os = require("os");
const path = require("path");
const {spawnSync} = require("child_process");

const root = path.resolve(__dirname, "..");
const treeSitter = path.join(root, "node_modules", ".bin", "tree-sitter");
const treeSitterHome = path.join(root, ".tmp", "tree-sitter-home");
const defaultTargets = [
  path.resolve(root, "../scrimba-next"),
  path.resolve(root, "../op"),
];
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
		out: path.join(root, "docs", "practical-shortcomings.md"),
		slicesDir: path.join(root, ".tmp", "practical-shortcomings-slices"),
		targets: [],
	};

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
		if (arg === "--out") {
			options.out = path.resolve(process.cwd(), argv[++i]);
		} else if (arg === "--slices-dir") {
			options.slicesDir = path.resolve(process.cwd(), argv[++i]);
		} else {
			options.targets.push(path.resolve(process.cwd(), arg));
		}
  }

  if (options.targets.length === 0) {
    options.targets = defaultTargets;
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

function runTreeSitter(file) {
	fs.mkdirSync(treeSitterHome, {recursive: true});
	const quiet = spawnSync(treeSitter, ["parse", "--quiet", file], {
		cwd: root,
		encoding: "utf8",
		env: {...process.env, HOME: treeSitterHome},
		maxBuffer: 32 * 1024 * 1024,
	});

	if (quiet.status === 0) {
		return {
			status: quiet.status,
			output: `${quiet.stdout}${quiet.stderr}`.trim(),
		};
	}

	const result = spawnSync(treeSitter, ["parse", file], {
		cwd: root,
		encoding: "utf8",
		env: {...process.env, HOME: treeSitterHome},
		maxBuffer: 64 * 1024 * 1024,
	});

	return {
		status: result.status,
		output: `${result.stdout}${result.stderr}`.trim() || `${quiet.stdout}${quiet.stderr}`.trim(),
	};
}

function diagnostics(output) {
  const pattern = /\((ERROR|MISSING)(?:\s+"?[^"\[]+"?)?\s+\[(\d+),\s+(\d+)\]\s+-\s+\[(\d+),\s+(\d+)\]/g;
  const out = [];
  let match;
  while ((match = pattern.exec(output))) {
    out.push({
      kind: match[1],
      startLine: Number(match[2]),
      startColumn: Number(match[3]),
      endLine: Number(match[4]),
      endColumn: Number(match[5]),
      span: Number(match[4]) - Number(match[2]),
    });
  }
  return out;
}

function bestDiagnostic(output) {
	const items = diagnostics(output);
	if (items.length === 0) return null;
	const specific = items.filter((item) => item.startLine > 0 || item.startColumn > 0);
	return (specific.length > 0 ? specific : items).sort((a, b) => {
    const span = a.span - b.span;
    if (span !== 0) return span;
    const line = a.startLine - b.startLine;
    if (line !== 0) return line;
    return a.startColumn - b.startColumn;
	})[0];
}

function unitDiagnostics(output, limit = 8) {
	const items = diagnostics(output);
	if (items.length === 0) return [null];

	const hasSpecific = items.some((item) => (item.startLine > 0 || item.startColumn > 0) && item.span <= 200);
	const candidates = items
		.filter((item) => {
			if (!hasSpecific) return true;
			if (item.startLine === 0 && item.startColumn === 0 && item.span > 20) return false;
			return item.span <= 200;
		})
		.sort((a, b) => {
			const line = a.startLine - b.startLine;
			if (line !== 0) return line;
			const column = a.startColumn - b.startColumn;
			if (column !== 0) return column;
			return a.span - b.span;
		});

	const units = [];
	for (const item of candidates) {
		const nearby = units.findIndex((unit) => Math.abs(unit.startLine - item.startLine) <= 2);
		if (nearby === -1) {
			units.push(item);
		} else if (item.span < units[nearby].span) {
			units[nearby] = item;
		}
	}

	return units.slice(0, limit);
}

function contextFor(file, diagnostic) {
	const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
	if (!diagnostic) {
		const rawSnippet = lines.slice(0, 5);
		return {line: 1, rawSnippet, focusLine: rawSnippet[0] || "", snippet: rawSnippet};
	}

	const start = Math.max(0, diagnostic.startLine - 2);
	const end = Math.min(lines.length, diagnostic.startLine + 5);
	const rawSnippet = lines.slice(start, end);
	const focusIndex = diagnostic.startLine - start;
	return {
		line: diagnostic.startLine + 1,
		rawSnippet,
		focusLine: rawSnippet[focusIndex] || "",
		snippet: rawSnippet.map((line, index) => `${String(start + index + 1).padStart(5)} ${line}`),
	};
}

function hasCodeDo(text) {
	return text
		.split(/\r?\n/)
		.some((line) => {
			const code = line.split("#")[0];
			return /\bdo\b|=>/.test(code);
		});
}

function classify(file, diagnostic, snippet, focusLine = "") {
  const text = snippet.join("\n");
	const focus = focusLine || "";

  if (/\btry\s+[^\n]*(?:\|=|&=|\+=|-=|\*=|\/=|%=|\?\?=|&&=|\|\|=)/.test(text)) {
    return ["try-augmented-assignment", "Prefix `try` before augmented assignment"];
  }
  if (/[^\n]\s+for\s+(?:await\s+)?(?:own\s+)?[A-Za-z_$][\w$-]*(?:\s*,\s*[A-Za-z_$][\w$-]*)?\s+(?:in|of)\s+/.test(text)) {
    return ["postfix-loop-statement", "Same-line postfix `for` after expression"];
  }
  if (/^\s*(if|elif|while|unless)\s+[^#\n]*\b[A-Za-z_$][\w$.-]*\s+["'`]/m.test(text)) {
    return ["parenless-call-condition", "Parenless call used as control-flow condition"];
  }
  if (/\b[A-Za-z_$][\w$.-]*\s+[^\n]*,\s*\[\s*$/.test(text) || /\]\s*,\s*\{/.test(text)) {
    return ["multiline-parenless-call", "Multiline parenless call arguments"];
  }
	if (/=\s*\n[ \t]+(?:if|unless)\b/.test(text)) {
		return ["if-initializer", "Indented `if`/`unless` used as an initializer value"];
	}
	if (/^\s*(?:global\s+|local\s+|export\s+|extend\s+)?(?:tag|class|mixin)(?=\s|$)|^\s*(?:static\s+)?(?:get|set|def|prop|declare)\b/.test(focus)) {
		return ["class-shape", "Class, tag, or member declaration shape"];
	}
	if (/^\s*(?:throw|return)\b/.test(focus)) {
		return ["return-throw-expression", "`return`/`throw` expression recovery"];
	}
	if (/^\s*(?:if|elif|unless|while)\b/.test(focus)) {
		return ["control-flow-condition", "Control-flow condition or suite recovery"];
	}
	if (/^\s*for\b/.test(focus)) {
		return ["loop-control", "Loop/control-flow variant"];
	}
	if (/^\s*try\s+.+\s=/.test(focus)) {
		return ["try-assignment", "Prefix `try` before assignment"];
	}
	if (/^\s*\$\w+\$\s+(?:def|static|class|tag|let|const)\b/.test(focus)) {
		return ["environment-gated-declaration", "Environment-gated declaration"];
	}
	if (/^\s*[A-Za-z_$#][\w$#-]*\\/.test(focus)) {
		return ["class-shape", "Class, tag, or member declaration shape"];
	}
	if (/^\s*[A-Za-z_$#][\w$#.-]*(?:!|\+\+|--)?\s+if\b/.test(focus)) {
		return ["postfix-condition-statement", "Expression with postfix `if`/`unless`"];
	}
	if (/^\s*#/.test(focus)) {
		return ["comment-recovery", "Comment or comment-like line recovery"];
	}
	if (/`|"""|'''|\\0|\\u|["'`][^"'`\n]*\{[^}\n]*\}[^"'`\n]*["'`]/.test(text)) {
		return ["string-or-interpolation", "String, regex, or interpolation recovery"];
	}
	if (/^\s*(?:try\s+)?(?:[A-Za-z_$#][\w$#.'"\[\]-]*|\([^)\n]+\)|\[[^\]\n]+\])\s*(?:\|\|=|&&=|\?\?=|[+\-*/%&|]?=)\s*/.test(focus)) {
		return ["assignment-expression-recovery", "Assignment expression recovery"];
	}
	if (/\?\?/.test(focus)) {
		return ["nullish-expression", "Nullish coalescing or nullish assignment expression"];
	}
	if (/\.\.|##|#[A-Za-z_$]/.test(focus)) {
		return ["member-chain", "Optional/private member chain recovery"];
	}
	if (/^\s*tag:\s*/.test(focus)) {
		return ["object-array-config", "Object/array/config literal recovery"];
	}
	if (/^\s*(global\s+)?css\b|^\s*(?:>|&|@@?[\w-]*|[%.*#][\w-])/.test(focus)) {
		return ["css-island", "CSS selector/value island"];
	}
	if (/^\s*(?:[a-zA-Z_][\w-]*|\d[\w-]*):[^\n]*/.test(focus) || /\b(?:as|bd|bg|bdr|bwr|bxs|c|d|ff|fl|fs|fw|g|gtc|h|lh|mah|maw|max-height|miw|ml|mr|mt|of|ofy|pe|pos|px|py|rd|rdt|ta|w|ws|zi):[^\n]*/.test(focus)) {
		return ["css-island", "CSS selector/value island"];
	}
  if (/^\s*(?:const|let)\s+\w+\s*=\s*new\s+<|^\s*<[$%]|^\s*<self|^\s*<\w|<>\s+\S/.test(focus)) {
    return ["tag-island", "Tag expression/body island"];
  }
	if (/^\s*(?:let|const)\s+\w+\s*=\s*(?:await\s+)?[A-Za-z_$][\w$.-]*\s+(?=[^\n:]+:)(?![^\n?]*\?)/.test(focus)) {
		return ["parenless-call-initializer", "Parenless call used as initializer value"];
	}
	if (/^\s*(?:let|const)\b/.test(focus) && !/\bdo\b|=>/.test(focus)) {
		return ["lexical-declaration-recovery", "Lexical declaration recovery"];
	}
	if (/^\s*(?:await\s+)?[A-Za-z_$#][\w$#.-]*(?:!|\([^)\n]*\))?\s+(?:if|unless)\b/.test(focus)) {
		return ["postfix-condition-statement", "Expression with postfix `if`/`unless`"];
	}
	if (/^\s*(?:await\s+)?[A-Za-z_$#][\w$#.-]*(?:!|\([^)\n]*\)|\s+(?:new\s+)?[^\s:=][^\n]*)/.test(focus) && !/\bdo\b|=>/.test(focus)) {
		return ["call-expression-statement", "Call or parenless-call statement recovery"];
	}
	if (/^\s*(?:await\s+)?[A-Za-z_$#][\w$#.-]*(?:!|\([^)\n]*\))?/.test(focus) && !/\bdo\b|=>/.test(focus)) {
		return ["expression-statement-recovery", "Expression statement recovery"];
	}
	if (/^\s*[!~+-]?[A-Za-z_$#][\w$#.-]*\s+(?:or|and|isa|is|isnt|[=!<>]=?)\s+/.test(focus)) {
		return ["binary-expression-recovery", "Binary/unary expression recovery"];
	}
	if (/\bdo\b|=>/.test(text)) {
		if (!hasCodeDo(text)) {
			return ["commented-do-noise", "`do` only appears in a comment near the diagnostic"];
		}
		if (/\\\([^)\n]*=>[^)\n]*\)/.test(text) || /\([^)\n]*=>[^)\n]*\)/.test(text) && !/\bdo\b/.test(text)) {
			return ["typed-function-signature", "Function type signature or callback type"];
		}
		if (/\bdo\s+\|[^|\n]*\|/.test(text)) {
			return ["do-pipe-callback", "Pipe-parameter `do |arg|` callback"];
		}
		if (/\bdo\s+\$\d?/.test(text)) {
			return ["do-placeholder-callback", "Placeholder `do $1` callback"];
		}
		if (/\bdo\(\s*\)/.test(text)) {
			return ["do-empty-parameters", "Zero-argument `do()` function"];
		}
		if (/\bdo\([^)\n]+\)/.test(text)) {
			return ["do-parameterized-function", "Parameterized `do(...)` function"];
		}
		if (/\b(?:test|it|describe)(?:\.[A-Za-z_$][\w$-]*)?\s+["'`][^"'`\n]+["'`]\s+do\b/.test(text)) {
			return ["do-test-block", "Test declaration with trailing `do` block"];
		}
		if (/\)\s+do\b/.test(text)) {
			return ["do-call-block", "Call expression with trailing `do` block"];
		}
		if (/\bdo\b/.test(text)) {
			return ["do-callback", "Other inline `do`/callback expression"];
		}
		return ["arrow-callback", "Arrow callback expression"];
  }
  if (/\b(class|constructor)\b|\bnew class\b|def\s+\[/.test(text)) {
    return ["class-shape", "Class, tag, or member declaration shape"];
  }
  if (/\bimport type\b|\bdeclare global\b|^\s*type\s|\bextends\s+\{|\bdef\s+@\w+<|\bclass\s+\w+<[^>\n]+>/.test(text)) {
    return ["ts-type-island", "TypeScript-like type island"];
  }
  if (/\bfor\b|\bcontinue\s+if\b|\bwhen\b|\bwhile\b|\buntil\b/.test(text)) {
    return ["loop-control", "Loop/control-flow variant"];
  }
  if (/\{|\}|\[|\]|\.\.\./.test(text)) {
    return ["object-array-config", "Object/array/config literal recovery"];
  }
  if (/MISSING/.test(diagnostic?.kind || "") || /MISSING/.test(text)) {
    return ["missing-token-recovery", "Missing-token recovery"];
  }

  return ["other", "Unclassified first parse shortcoming"];
}

function escapeCell(value) {
  return String(value).replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>");
}

function main() {
  const options = parseArguments(process.argv.slice(2));
	const targetSummaries = [];
	const allUnits = [];

	for (const target of options.targets) {
		const files = walkImbaFiles(target).sort();
		const failedFiles = [];
		const units = [];
		let clean = 0;
		let totalBytes = 0;

    for (const file of files) {
      const bytes = fs.statSync(file).size;
      totalBytes += bytes;
      const result = runTreeSitter(file);
		if (result.status === 0) {
			clean++;
			continue;
		}

		failedFiles.push(file);
		const diagnostics = unitDiagnostics(result.output);
		for (let index = 0; index < diagnostics.length; index++) {
			const diagnostic = diagnostics[index];
			const context = contextFor(file, diagnostic);
			const [shortcoming, description] = classify(file, diagnostic, context.rawSnippet, context.focusLine);
			units.push({
				target,
				targetName: targetName(target),
				file,
				relative: path.relative(target, file),
				bytes,
				unitBytes: bytes / diagnostics.length,
				line: context.line,
				unit: index + 1,
				unitCount: diagnostics.length,
				shortcoming,
				description,
				rawSnippet: context.rawSnippet,
				snippet: context.snippet,
			});
		}
	}

	targetSummaries.push({
		target,
		label: targetName(target),
		files: files.length,
		clean,
		failedFiles,
		units,
		totalBytes,
		failedBytes: failedFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0),
	});
	allUnits.push(...units);
	}

	const allFailedFiles = new Set(allUnits.map((unit) => unit.file));
	const totalFailedFiles = allFailedFiles.size;
	const totalUnits = allUnits.length;
	const totalUnitBytes = allUnits.reduce((sum, item) => sum + item.unitBytes, 0);
	const byShortcoming = new Map();
	for (const unit of allUnits) {
		const summary = byShortcoming.get(unit.shortcoming) || {
			shortcoming: unit.shortcoming,
			description: unit.description,
			files: new Set(),
			units: 0,
			unitBytes: 0,
			examples: [],
		};
		summary.files.add(unit.file);
		summary.units++;
		summary.unitBytes += unit.unitBytes;
		if (summary.examples.length < 5) {
			summary.examples.push(`${unit.targetName}/${unit.relative}:${unit.line}`);
		}
		byShortcoming.set(unit.shortcoming, summary);
	}

	fs.rmSync(options.slicesDir, {recursive: true, force: true});
	for (const unit of allUnits) {
		const relative = path.join(
			unit.targetName,
			unit.relative.replace(/[^A-Za-z0-9._/-]+/g, "_"),
			`L${unit.line}-U${unit.unit}-of-${unit.unitCount}-${unit.shortcoming}.imba`
		);
		const outPath = path.join(options.slicesDir, relative);
		fs.mkdirSync(path.dirname(outPath), {recursive: true});
		fs.writeFileSync(outPath, `${unit.rawSnippet.join(os.EOL)}${os.EOL}`);
		unit.slicePath = path.relative(root, outPath);
	}

	const lines = [];
	lines.push("# Practical Shortcomings");
	lines.push("");
	lines.push("Generated by `node scripts/isolate-practical-shortcomings.js`.");
	lines.push(`Unitary cutouts are generated under \`${path.relative(root, options.slicesDir)}\`.`);
  lines.push("");
  lines.push("## Coverage Snapshot");
  lines.push("");
  lines.push("| Target | Clean files | Failed files | File coverage | Byte coverage |");
  lines.push("| --- | ---: | ---: | ---: | ---: |");
  for (const summary of targetSummaries) {
    const fileCoverage = summary.files > 0 ? (summary.clean / summary.files) * 100 : 100;
    const cleanBytes = summary.totalBytes - summary.failedBytes;
    const byteCoverage = summary.totalBytes > 0 ? (cleanBytes / summary.totalBytes) * 100 : 100;
		lines.push(`| \`${summary.label}\` | ${summary.clean}/${summary.files} | ${summary.failedFiles.length} | ${fileCoverage.toFixed(2)}% | ${byteCoverage.toFixed(2)}% |`);
	}

  lines.push("");
	lines.push("## Usage Score By Shortcoming");
	lines.push("");
	lines.push("Each failed file is split into up to eight unitary diagnostic slices so one early parse error does not hide later shortcomings. Usage score is the average of unit share, failed-file share, and weighted failed-byte share across both targets.");
	lines.push("");
	lines.push("| Rank | Shortcoming | Usage score | Units | Files | Weighted failed bytes | Examples |");
	lines.push("| ---: | --- | ---: | ---: | ---: | ---: | --- |");
	[...byShortcoming.values()]
		.map((item) => {
			const fileCount = item.files.size;
			const unitShare = totalUnits > 0 ? item.units / totalUnits : 0;
			const fileShare = totalFailedFiles > 0 ? fileCount / totalFailedFiles : 0;
			const byteShare = totalUnitBytes > 0 ? item.unitBytes / totalUnitBytes : 0;
			return {
				...item,
				fileCount,
				score: (unitShare + fileShare + byteShare) / 3,
			};
		})
		.sort((a, b) => b.score - a.score || b.units - a.units || a.shortcoming.localeCompare(b.shortcoming))
		.forEach((item, index) => {
			lines.push(`| ${index + 1} | \`${item.shortcoming}\`: ${escapeCell(item.description)} | ${(item.score * 100).toFixed(2)}% | ${item.units} | ${item.fileCount} | ${Math.round(item.unitBytes)} | ${escapeCell(item.examples.join(", "))} |`);
		});

	lines.push("");
	lines.push("## Unitary Shortcoming Slices");
	lines.push("");
	lines.push("| Target | File | Unit | Line | Bytes | Shortcoming | Slice | Evidence |");
	lines.push("| --- | --- | ---: | ---: | ---: | --- | --- | --- |");
	allUnits
		.sort((a, b) => b.bytes - a.bytes || a.file.localeCompare(b.file) || a.unit - b.unit)
		.forEach((unit) => {
			lines.push(`| \`${unit.targetName}\` | \`${escapeCell(unit.relative)}\` | ${unit.unit}/${unit.unitCount} | ${unit.line} | ${unit.bytes} | \`${unit.shortcoming}\` | \`${escapeCell(unit.slicePath)}\` | ${escapeCell(unit.snippet.slice(0, 4).join("<br>"))} |`);
		});

  fs.mkdirSync(path.dirname(options.out), {recursive: true});
  fs.writeFileSync(options.out, `${lines.join(os.EOL)}${os.EOL}`);
  console.log(`Wrote ${options.out}`);
}

main();
