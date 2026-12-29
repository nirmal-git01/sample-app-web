// Verifies the ESLint setup required by COSPACE-284.
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..", "..");
const pkg = JSON.parse(
  fs.readFileSync(path.join(root, "package.json"), "utf8"),
);
const eslintBin = path.join(root, "node_modules", "eslint", "bin", "eslint.js");

const lintStdin = (code, extraArgs = []) =>
  spawnSync(
    process.execPath,
    [
      eslintBin,
      "--stdin",
      "--stdin-filename",
      "src/sample.js",
      "--format",
      "json",
      ...extraArgs,
    ],
    { cwd: root, input: code, encoding: "utf8" },
  );

describe("ESLint configuration", () => {
  test("package.json defines lint (no write) and lint:fix scripts", () => {
    expect(pkg.scripts.lint).toBe("eslint .");
    expect(pkg.scripts.lint).not.toMatch(/--fix/);
    expect(pkg.scripts["lint:fix"]).toBe("eslint . --fix");
  });

  test("reports unused variables as errors", () => {
    const result = lintStdin("const unused = 1;\n");
    const messages = JSON.parse(result.stdout)[0].messages;
    expect(result.status).toBe(1);
    expect(messages.map((m) => m.ruleId)).toContain("no-unused-vars");
  });

  test("passes clean code", () => {
    const result = lintStdin("export const used = 1;\n");
    expect(result.status).toBe(0);
  });

  test("--fix output fixes auto-fixable issues and keeps remaining ones", () => {
    const result = lintStdin(
      "var a = 1\nexport const b = a;\nconst unused = 2;\n",
      ["--fix-dry-run"],
    );
    const [file] = JSON.parse(result.stdout);
    expect(file.output).toContain("const a = 1");
    expect(file.messages.map((m) => m.ruleId)).toContain("no-unused-vars");
  });
});
