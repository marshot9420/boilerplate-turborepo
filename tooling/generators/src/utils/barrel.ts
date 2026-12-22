import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import ts from "typescript";

// Insert only this component's exports. Rebuilding the barrel from directory
// names would drop handwritten aliases, type exports and comments.
function insertExport(source: string, modulePath: string, name: string, typeOnly: boolean) {
  const file = ts.createSourceFile("index.ts", source, ts.ScriptTarget.Latest);
  let position = source.length;

  for (const declaration of file.statements) {
    if (
      !ts.isExportDeclaration(declaration) ||
      !declaration.moduleSpecifier ||
      !ts.isStringLiteral(declaration.moduleSpecifier)
    )
      continue;

    const from = declaration.moduleSpecifier.text;
    const clause = declaration.exportClause;
    if (from === modulePath) {
      if (!clause && (!declaration.isTypeOnly || typeOnly)) return source;
      if (
        clause &&
        ts.isNamedExports(clause) &&
        clause.elements.some((element) => element.name.text === name)
      )
        return source;
    }

    // Match the repository's module order, with type exports first.
    if (
      position === source.length &&
      (from.localeCompare(modulePath, "en", { numeric: true }) > 0 ||
        (from === modulePath && typeOnly && !declaration.isTypeOnly))
    ) {
      const comments = ts.getLeadingCommentRanges(source, declaration.getFullStart());
      position = comments?.[0]?.pos ?? declaration.getStart(file);
    }
  }

  const line = `export ${typeOnly ? "type " : ""}{ ${name} } from "${modulePath}";\n`;
  const before = source.slice(0, position);
  return before + (before && !before.endsWith("\n") ? "\n" : "") + line + source.slice(position);
}

export async function exposeComponent(
  directory: string,
  child: string,
  component: string,
  includeProps = false,
) {
  const file = path.join(directory, "index.ts");
  const source = await readFile(file, "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  const modulePath = `./${child}`;
  const withTypes = includeProps
    ? insertExport(source, modulePath, `${component}Props`, true)
    : source;
  const result = insertExport(withTypes, modulePath, component, false);
  if (result !== source) await writeFile(file, result);
}
