#!/usr/bin/env node
/**
 * Paketleri npmjs.com'a yayınlar — CI'da token'sız (npm Trusted Publishing / OIDC).
 *
 * Her paket için: sürüm npm'de zaten varsa atlanır; yoksa `pnpm pack` ile
 * tarball üretilir (workspace:* bağımlılıkları gerçek sürüme çevrilir) ve
 * `npm publish <tgz>` ile yayınlanır. npm ≥ 11.5.1 GitHub Actions'ta OIDC ile
 * kimlik doğrular ve provenance'ı otomatik ekler.
 *
 * Yerelde de çalışır: `npm login` + `node scripts/publish-npm.mjs` (2FA onayı
 * tarayıcıda istenir; terminal etkileşimli olmalı).
 *
 * changesets/action GitHub release/etiket oluşturabilsin diye yayınlanan her
 * paket için "New tag:" satırı basılır.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const PACKAGES = ["packages/tokens", "packages/ui", "packages/ui-native"];
const REGISTRY = "https://registry.npmjs.org";

const out = mkdtempSync(join(tmpdir(), "ds-publish-"));
let failed = false;

for (const dir of PACKAGES) {
  const pkg = JSON.parse(readFileSync(join(ROOT, dir, "package.json"), "utf8"));
  const id = `${pkg.name}@${pkg.version}`;

  let exists = false;
  try {
    execFileSync("npm", ["view", id, "version", "--registry", REGISTRY], { stdio: "pipe" });
    exists = true;
  } catch {
    exists = false;
  }
  if (exists) {
    console.log(`= ${id} zaten yayında, atlanıyor`);
    continue;
  }

  const before = new Set(readdirSync(out));
  execFileSync("pnpm", ["pack", "--pack-destination", out], { cwd: join(ROOT, dir), stdio: "inherit" });
  const tgz = readdirSync(out).find((f) => !before.has(f));
  if (!tgz) throw new Error(`${id}: tarball üretilemedi`);

  try {
    execFileSync("npm", ["publish", join(out, tgz), "--access", "public", "--registry", REGISTRY], {
      stdio: "inherit",
    });
    // changesets/action "New tag:" satırındaki etiketi push eder; etiketi burada oluştur.
    try {
      execFileSync("git", ["tag", id], { cwd: ROOT, stdio: "pipe" });
    } catch {
      /* etiket zaten varsa sorun değil */
    }
    console.log(`🦋  New tag: ${id}`);
  } catch {
    console.error(`✗ ${id} yayınlanamadı`);
    failed = true;
  }
}

if (failed) process.exit(1);
