import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "certs");
const key = path.join(dir, "localhost-key.pem");
const cert = path.join(dir, "localhost-cert.pem");

if (existsSync(key) && existsSync(cert)) process.exit(0);

mkdirSync(dir, { recursive: true });
execFileSync(
  "openssl",
  [
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-sha256",
    "-nodes",
    "-days",
    "825",
    "-keyout",
    key,
    "-out",
    cert,
    "-subj",
    "/CN=localhost",
    "-addext",
    "subjectAltName=DNS:localhost,DNS:*.localhost,IP:127.0.0.1,IP:::1",
  ],
  { stdio: "inherit" },
);
console.log("Created local TLS files in certs/ (gitignored).");
