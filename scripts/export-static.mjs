/**
 * Build a static copy of the public site for hosting that has no Node.js.
 *
 * `npm run build` and `npm start` stay the Node server. This script hides server-only
 * routes for one `next build` with STATIC_EXPORT=1 (`output: "export"`,
 * `images.unoptimized`, `trailingSlash`), then puts those routes back.
 * Published text comes from data/site-content.json because DATABASE_URL is
 * cleared for the build. The build runs in this project so Turbopack can see
 * node_modules. A previous `.next` directory is restored afterwards.
 *
 * Upload the contents of `out/` as the host document root.
 */
import { spawn } from "node:child_process";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stashRoot = path.join(root, ".static-export-stash");
const manifestPath = path.join(stashRoot, "manifest.json");
const nextDir = path.join(root, ".next");
const nextBackup = path.join(root, ".next-server-backup");

const serverOnly = ["app/api", "app/dromadmin", "app/uploads", "app/protected", "proxy.ts"];

const requiredPages = [
  "index.html",
  "about/index.html",
  "portfolio/branding/index.html",
  "portfolio/photobooks/index.html",
  "portfolio/print/index.html",
  "portfolio/packaging/index.html",
  "portfolio/digital/index.html",
  "portfolio/illustrations/index.html",
  "404.html",
];

const absent = ["dromadmin", "dromadmin/index.html", "api", "protected"];

function run(command, args, options) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit", ...options });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited with ${code}`));
    });
  });
}

async function restoreStash() {
  if (!existsSync(manifestPath)) {
    if (existsSync(stashRoot)) await rm(stashRoot, { recursive: true, force: true });
    return;
  }
  const hidden = JSON.parse(await readFile(manifestPath, "utf8"));
  if (!Array.isArray(hidden)) throw new Error("Static export stash manifest is invalid");
  for (const rel of hidden) {
    if (typeof rel !== "string" || rel.includes("..")) continue;
    const from = path.join(stashRoot, rel);
    const dest = path.join(root, rel);
    if (!existsSync(from)) continue;
    await mkdir(path.dirname(dest), { recursive: true });
    if (existsSync(dest)) {
      throw new Error(`Cannot restore ${rel}: that path already exists`);
    }
    await rename(from, dest);
  }
  await rm(stashRoot, { recursive: true, force: true });
}

async function hideServerRoutes() {
  await restoreStash();
  await mkdir(stashRoot, { recursive: true });
  const hidden = [];
  for (const rel of serverOnly) {
    const from = path.join(root, rel);
    if (!existsSync(from)) continue;
    const to = path.join(stashRoot, rel);
    await mkdir(path.dirname(to), { recursive: true });
    await rename(from, to);
    hidden.push(rel);
    await writeFile(manifestPath, JSON.stringify(hidden));
  }
  const missing = serverOnly.filter((rel) => !hidden.includes(rel));
  if (missing.length) {
    throw new Error(`Static export could not find server-only paths to hide: ${missing.join(", ")}`);
  }
}

function assertExport(outDir) {
  const missing = requiredPages.filter((page) => !existsSync(path.join(outDir, page)));
  if (missing.length) {
    throw new Error(`Static export is missing public pages: ${missing.join(", ")}`);
  }
  const leaked = absent.filter((page) => existsSync(path.join(outDir, page)));
  if (leaked.length) {
    throw new Error(`Static export included server-only paths: ${leaked.join(", ")}`);
  }
}

async function restoreNextDir(backedUp) {
  await rm(nextDir, { recursive: true, force: true });
  if (backedUp) await rename(nextBackup, nextDir);
}

let backedUpNext = false;
try {
  if (existsSync(nextBackup)) {
    throw new Error(`Remove ${nextBackup} before exporting. It looks like a previous export was interrupted.`);
  }
  if (existsSync(nextDir)) {
    await rename(nextDir, nextBackup);
    backedUpNext = true;
  }

  console.log("Hiding admin, API, and other server-only routes for this build");
  await hideServerRoutes();

  const env = { ...process.env, STATIC_EXPORT: "1", DATABASE_URL: "" };
  const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
  await run(process.execPath, [nextBin, "build"], { cwd: root, env });

  const outDir = path.join(root, "out");
  assertExport(outDir);
  console.log(`\nStatic site: ${outDir}`);
  console.log("Upload the contents of that folder as the host document root.");
  console.log("Admin, API routes, Postgres, and sign-in are not in this folder.");
} finally {
  await restoreStash();
  await restoreNextDir(backedUpNext);
}
