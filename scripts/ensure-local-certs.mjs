import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "certs");
const key = path.join(dir, "localhost-key.pem");
const cert = path.join(dir, "localhost-cert.pem");
const stamp = path.join(dir, ".trusted-ca");

function which(bin) {
  try {
    return execFileSync("which", [bin], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

function hasMkcertCert() {
  if (!existsSync(cert) || !existsSync(key) || !existsSync(stamp)) return false;
  try {
    const pem = readFileSync(cert, "utf8");
    return pem.includes("mkcert development certificate");
  } catch {
    return false;
  }
}

function trustCaInChrome(caPem) {
  const certutil = which("certutil");
  if (!certutil || !existsSync(caPem)) return;
  const dbs = [
    path.join(process.env.HOME ?? "", ".pki/nssdb"),
    path.join(process.env.HOME ?? "", "snap/chromium/current/.pki/nssdb"),
  ];
  for (const db of dbs) {
    if (!existsSync(path.join(db, "cert9.db"))) continue;
    try {
      execFileSync(
        certutil,
        ["-d", `sql:${db}`, "-A", "-t", "C,,", "-n", "mkcert development CA", "-i", caPem],
        { stdio: "ignore" },
      );
    } catch {
      /* already trusted */
    }
  }
}

mkdirSync(dir, { recursive: true });
const mkcert = which("mkcert");

if (mkcert) {
  if (!hasMkcertCert()) {
    execFileSync(
      mkcert,
      [
        "-key-file",
        key,
        "-cert-file",
        cert,
        "localhost",
        "127.0.0.1",
        "::1",
      ],
      { stdio: "inherit" },
    );
    writeFileSync(stamp, "mkcert\n");
  }
  try {
    const caroot = execFileSync(mkcert, ["-CAROOT"], { encoding: "utf8" }).trim();
    trustCaInChrome(path.join(caroot, "rootCA.pem"));
  } catch {
    /* optional */
  }
  process.exit(0);
}

if (existsSync(key) && existsSync(cert)) process.exit(0);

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
console.log("Created a self-signed cert. Install mkcert (brew install mkcert nss) so Chrome trusts localhost.");
