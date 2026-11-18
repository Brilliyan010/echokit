#!/usr/bin/env node
/**
 * create-echokit-app — scaffold a new sound-driven app from the EchoKit
 * template in one command:
 *
 *   npx create-echokit-app my-app
 *
 * Copies tools/create-echokit-app/template, renames the package, and prints
 * the next steps. No network calls, no accounts.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

export function scaffold(name, targetDir) {
  const template = join(root, 'template');
  if (!existsSync(template)) throw new Error(`Template missing: ${template}`);
  if (existsSync(targetDir) && readdirSync(targetDir).length > 0) {
    throw new Error(`Target directory already exists and is not empty: ${targetDir}`);
  }
  mkdirSync(targetDir, { recursive: true });
  cpSync(template, targetDir, { recursive: true });
  const pkgPath = join(targetDir, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  pkg.name = name;
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  return targetDir;
}

const args = process.argv.slice(2);
if (import.meta.url === `file://${process.argv[1]}`) {
  const name = args[0];
  if (!name || args.includes('--help') || args.includes('-h')) {
    console.log('Usage: create-echokit-app <app-name> [target-dir]');
    process.exit(name ? 0 : 1);
  }
  const target = resolve(args[1] ?? name);
  try {
    scaffold(name, target);
    console.log(`Created ${name} in ${target}`);
    console.log('Next steps:');
    console.log(`  cd ${target}`);
    console.log('  pnpm install');
    console.log('  pnpm dev');
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
