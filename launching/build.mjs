// Builds the launching-soon page into launching/dist, reusing the portfolio's base styles and crowd.
import { cp, readFile, rm, writeFile } from "node:fs/promises";
import ts from "typescript";

const here = (path) => new URL(path, import.meta.url);
const read = (path) => readFile(here(path), "utf8");
const compile = async (path) =>
  ts.transpileModule(await read(path), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;

await rm(here("dist"), { recursive: true, force: true });
await cp(here("public"), here("dist"), { recursive: true });
await writeFile(here("dist/crowd.js"), await compile("../src/lib/crowd.ts"));
await writeFile(here("dist/main.js"), (await compile("main.ts")).replace("../src/lib/crowd", "./crowd.js"));
await writeFile(here("dist/style.css"), (await read("../src/styles/base.css")) + (await read("style.css")));
console.log("Built launching/dist");
