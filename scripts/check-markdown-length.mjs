import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const ignoredDirectories = new Set([
  ".git",
  ".next",
  "coverage",
  "node_modules",
]);
const violations = [];

async function checkDirectory(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        await checkDirectory(path.join(directory, entry.name));
      }
      continue;
    }

    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) continue;

    const filePath = path.join(directory, entry.name);
    const content = (await readFile(filePath, "utf8")).replace(/\r\n/g, "\n");
    const lines = content.split("\n");
    if (lines.at(-1) === "") lines.pop();

    if (lines.length > 50) {
      violations.push(`${path.relative(root, filePath)}: ${lines.length} lines`);
    }
  }
}

await checkDirectory(root);

if (violations.length > 0) {
  console.error("Markdown files must contain at most 50 lines:");
  for (const violation of violations) console.error(`- ${violation}`);
  process.exitCode = 1;
} else {
  console.log("Markdown line limit passed (50 lines maximum).");
}
