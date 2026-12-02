/**
 * Builds public/data/banks/{CC}.json from the public SWIFT directory
 * (PeterNotenboom/SwiftCodes). Unique institution names per country.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "data", "banks");
const LIST_URL = "https://api.github.com/repos/PeterNotenboom/SwiftCodes/contents/AllCountries";
const RAW = "https://raw.githubusercontent.com/PeterNotenboom/SwiftCodes/master/AllCountries";

const EUROZONE = [
  "AT",
  "BE",
  "HR",
  "CY",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PT",
  "SK",
  "SI",
  "ES",
  "AD",
  "MC",
  "SM",
  "VA",
  "ME",
];

function titleBank(raw) {
  const name = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!name) return "";
  if (name !== name.toUpperCase()) return name;
  return name.toLowerCase().replace(/(^|[\s(/.-])([a-z])/g, (_, prefix, letter) => prefix + letter.toUpperCase());
}

function normalizeEntry(row) {
  const name = titleBank(row?.bank ?? row?.name ?? "");
  if (!name) return null;
  const swift = String(row?.swift_code ?? row?.swift ?? "").trim().toUpperCase();
  return swift ? { name, swift } : { name };
}

function mergeUnique(rows) {
  const seen = new Map();
  for (const row of rows) {
    const item = normalizeEntry(row);
    if (!item) continue;
    const key = item.name.toLowerCase();
    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, item);
      continue;
    }
    if (!existing.swift && item.swift) seen.set(key, item);
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": "trustnet-bank-sync" },
  });
  if (!response.ok) throw new Error(`${url} → ${response.status}`);
  return response.json();
}

async function mapPool(items, limit, worker) {
  const queue = [...items];
  const running = [];
  const results = [];
  const pump = async () => {
    while (queue.length) {
      const item = queue.shift();
      results.push(await worker(item));
    }
  };
  for (let i = 0; i < Math.min(limit, items.length); i += 1) running.push(pump());
  await Promise.all(running);
  return results;
}

const listing = await fetchJson(LIST_URL);
const files = listing
  .map((item) => item.name)
  .filter((name) => /^[A-Z]{2}\.json$/.test(name));

await mkdir(OUT, { recursive: true });

const byCountry = {};
let failed = 0;

await mapPool(files, 8, async (file) => {
  const code = file.slice(0, 2);
  try {
    const payload = await fetchJson(`${RAW}/${file}`);
    const list = Array.isArray(payload?.list) ? payload.list : Array.isArray(payload) ? payload : [];
    const banks = mergeUnique(list);
    byCountry[code] = banks;
    await writeFile(path.join(OUT, `${code}.json`), JSON.stringify(banks));
    process.stdout.write(`${code} ${banks.length}\n`);
  } catch (error) {
    failed += 1;
    process.stderr.write(`${code} failed: ${error.message}\n`);
  }
});

const euroBanks = mergeUnique(
  EUROZONE.flatMap((code) => (byCountry[code] ?? []).map((item) => ({ bank: item.name, swift_code: item.swift }))),
);
await writeFile(path.join(OUT, "EU.json"), JSON.stringify(euroBanks));
console.log(`EU ${euroBanks.length}`);
console.log(`wrote ${files.length - failed} countries to ${OUT}`);
if (failed) process.exitCode = 1;
