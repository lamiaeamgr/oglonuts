import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execFile } from "child_process";
import { promisify } from "util";
import express from "express";
import { Router } from "express";
import { requireAuth, requirePermission } from "../middleware/auth.js";

const execFileAsync = promisify(execFile);
const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.join(__dirname, "../..");
const frontendRoot = path.join(backendRoot, "..");

function readPkg(dir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  } catch {
    return null;
  }
}

function cleanVersion(version) {
  const raw = String(version || "").trim();
  if (!raw) return "—";
  const cleaned = raw
    .replace(/^v/i, "")
    .replace(/^[\^~>=<\s]+/, "")
    .replace(/\s+.*$/, "")
    .trim();
  const match = cleaned.match(/\d[\d.]*[-\w.]*/);
  return match ? match[0] : cleaned || "—";
}

function depsList(pkg, kind = "dependencies") {
  const deps = pkg?.[kind] || {};
  return Object.entries(deps).map(([name, version]) => ({
    name,
    version: cleanVersion(version),
    kind,
  }));
}

async function outdated(dir) {
  try {
    const { stdout } = await execFileAsync(
      process.platform === "win32" ? "npm.cmd" : "npm",
      ["outdated", "--json", "--long"],
      { cwd: dir, timeout: 20000, windowsHide: true },
    );
    const data = stdout ? JSON.parse(stdout) : {};
    return Object.entries(data).map(([name, info]) => ({
      name,
      current: info.current,
      wanted: info.wanted,
      latest: info.latest,
      type: info.type,
    }));
  } catch (err) {
    // npm outdated exits with code 1 when updates exist
    if (err.stdout) {
      try {
        const data = JSON.parse(err.stdout);
        return Object.entries(data).map(([name, info]) => ({
          name,
          current: info.current,
          wanted: info.wanted,
          latest: info.latest,
          type: info.type,
        }));
      } catch {
        return [];
      }
    }
    return [];
  }
}

router.get("/", requireAuth, requirePermission("reports.view"), async (_req, res) => {
  const backendPkg = readPkg(backendRoot);
  const frontendPkg = readPkg(frontendRoot);
  const [backendOutdated, frontendOutdated] = await Promise.all([
    outdated(backendRoot),
    outdated(frontendRoot),
  ]);

  res.json({
    report: {
      generatedAt: new Date().toISOString(),
      runtime: {
        node: process.version,
        platform: process.platform,
        arch: process.arch,
        express: cleanVersion(express.version || backendPkg?.dependencies?.express || "unknown"),
      },
      backend: {
        name: backendPkg?.name,
        version: cleanVersion(backendPkg?.version),
        dependencies: depsList(backendPkg, "dependencies"),
        outdated: backendOutdated.map((item) => ({
          ...item,
          current: cleanVersion(item.current),
          wanted: cleanVersion(item.wanted),
          latest: cleanVersion(item.latest),
        })),
      },
      frontend: {
        name: frontendPkg?.name,
        version: cleanVersion(frontendPkg?.version),
        dependencies: [
          ...depsList(frontendPkg, "dependencies"),
          ...depsList(frontendPkg, "devDependencies"),
        ],
        outdated: frontendOutdated.map((item) => ({
          ...item,
          current: cleanVersion(item.current),
          wanted: cleanVersion(item.wanted),
          latest: cleanVersion(item.latest),
        })),
        vite: cleanVersion(frontendPkg?.devDependencies?.vite || ""),
        react: cleanVersion(frontendPkg?.dependencies?.react || ""),
      },
      recommendations: [
        ...(backendOutdated.length
          ? [`${backendOutdated.length} backend package(s) can be updated.`]
          : ["Backend dependencies look up to date."]),
        ...(frontendOutdated.length
          ? [`${frontendOutdated.length} frontend package(s) can be updated.`]
          : ["Frontend dependencies look up to date."]),
      ],
    },
  });
});

export default router;
