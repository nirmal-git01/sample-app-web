// COSPACE-284: end-to-end checks of the real `npm run lint` / `lint:fix`
// scripts against temporary fixture files (see test/features/eslint.feature).
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pathToFileURL } = require("url");

const root = path.resolve(__dirname, "..", "..");
const pkg = JSON.parse(
  fs.readFileSync(path.join(root, "package.json"), "utf8"),
);
let dir;

// Each test runs the real npm scripts (eslint . / eslint . --fix) inside an
// isolated temp project that reuses the repo ESLint config, so that
// "--fix" can never touch the real source tree.
const write = (name, code) => {
  const file = path.join(dir, name);
  fs.writeFileSync(file, code);
  return file;
};

const npmRun = (script) => {
  const result = spawnSync(`npm run ${script} --silent -- --format json`, {
    cwd: dir,
    encoding: "utf8",
    shell: true,
    env: {
      ...process.env,
      PATH:
        path.join(root, "node_modules", ".bin") +
        path.delimiter +
        process.env.PATH,
    },
  });
  let report = [];
  try {
    report = JSON.parse(result.stdout);
  } catch {
    // leave empty; assertions on status will surface the problem
  }
  return {
    status: result.status,
    messages: report
      .filter((f) => !f.filePath.endsWith("eslint.config.mjs"))
      .flatMap((f) => f.messages),
  };
};

const rules = (r) => r.messages.map((m) => m.ruleId);

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "eslint-fixture-"));
  fs.writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({
      type: "module",
      scripts: { lint: pkg.scripts.lint, "lint:fix": pkg.scripts["lint:fix"] },
    }),
  );
  fs.writeFileSync(
    path.join(dir, "eslint.config.mjs"),
    `export { default } from ${JSON.stringify(pathToFileURL(path.join(root, "eslint.config.mjs")).href)};
`,
  );
});
afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("AC1: npm run lint", () => {
  test("reports violations and leaves the file unchanged", () => {
    const code = "var a = 1;\nexport const b = a;\nconst unused = 2;\n";
    const file = write("a.js", code);
    const r = npmRun("lint");
    expect(r.status).toBe(1);
    expect(rules(r)).toContain("no-var");
    expect(fs.readFileSync(file, "utf8")).toBe(code);
  });

  test("exits 0 for clean code", () => {
    write("ok.js", "export const ok = 1;\n");
    const r = npmRun("lint");
    expect(r.status).toBe(0);
    expect(r.messages).toEqual([]);
  });
});

describe("AC2: unused variables", () => {
  test.each([
    ["unused variable", "const unused = 1;\n", true],
    [
      "arg before a used arg (after-used)",
      "export const f = (a, b) => b;\n",
      false,
    ],
    ["unused last arg", "export const f = (a, b) => a;\n", true],
    [
      "rest sibling (ignoreRestSiblings)",
      "const { x, ...rest } = { x: 1 };\nexport { rest };\n",
      false,
    ],
  ])("%s", (_name, code, reported) => {
    write("u.js", code);
    const r = npmRun("lint");
    const hit = r.messages.find((m) => m.ruleId === "no-unused-vars");
    expect(Boolean(hit)).toBe(reported);
    if (hit) expect(hit.severity).toBe(2);
  });
});

describe("AC3: npm run lint:fix", () => {
  test("fixes auto-fixable issues and reports the remaining ones", () => {
    const file = write(
      "f.js",
      "var a = 1;\nexport const b = a;\nconst unused = 2;\n",
    );
    const r = npmRun("lint:fix");
    expect(fs.readFileSync(file, "utf8")).toContain("const a = 1;");
    expect(fs.readFileSync(file, "utf8")).not.toMatch(/\bvar\b/);
    expect(rules(r)).toContain("no-unused-vars");
    expect(rules(r)).not.toContain("no-var");
    expect(r.status).toBe(1);
  });

  test("exits 0 when all issues are auto-fixable", () => {
    const file = write("g.js", "var a = 1;\nexport { a };\n");
    const r = npmRun("lint:fix");
    expect(fs.readFileSync(file, "utf8")).toContain("const a = 1;");
    expect(r.status).toBe(0);
  });
});
