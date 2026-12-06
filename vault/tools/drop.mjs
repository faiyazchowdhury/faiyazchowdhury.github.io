#!/usr/bin/env node
// Encrypt an item to the Vault's public lock and append it to vault/inbox.json.
// Only the phone holding the vault's private key can open it; the lock itself can't read anything.
//
// Usage:
//   node vault/tools/drop.mjs <item.json> [<item.json> ...]
// The lock is read from vault/lock.txt (the "vault-lock-1:..." string from the app's "Show my lock").
//
// Item format (JSON file):
//   { "kind": "person", "name": "...", "relation": "Friend", "stage": "long", "scores": { "trust": 8, "care": 9,
//     "like": 9, "appraise": 7, "recognize": 6, "desire": null, "crave": null }, "note": "..." }
//   Scores are 0-10; null means "not applicable". "stage" is "early" (the first months, scored with the early
//   weights) or "long" (the default). For an existing person (matched by name), only the fields given are updated.
//   The Vault's diary was retired (its chats live in Claude), so "diary" items are no longer accepted.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { webcrypto as crypto } from "node:crypto";

const here = dirname(fileURLToPath(import.meta.url));
const vaultDir = join(here, "..");
const lockText = readFileSync(join(vaultDir, "lock.txt"), "utf8").trim();
const m = /^vault-lock-1:([A-Za-z0-9+/]+)$/.exec(lockText);
if (!m) { console.error("vault/lock.txt doesn't contain a valid vault-lock-1 string"); process.exit(1); }
const pad = m[1] + "=".repeat((4 - (m[1].length % 4)) % 4);
const { x, y } = JSON.parse(Buffer.from(pad, "base64").toString("utf8"));
const b64 = (buf) => Buffer.from(buf).toString("base64");

const recipient = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x, y, ext: true }, { name: "ECDH", namedCurve: "P-256" }, false, []);
const inboxPath = join(vaultDir, "inbox.json");
const inbox = JSON.parse(readFileSync(inboxPath, "utf8"));
inbox.items = inbox.items || [];

const files = process.argv.slice(2);
if (!files.length) { console.error("Give at least one item .json file"); process.exit(1); }
for (const f of files) {
  const item = JSON.parse(readFileSync(f, "utf8"));
  if (item.kind !== "person") { console.error(`${f}: kind must be "person"`); process.exit(1); }
  if (item.stage && !["early", "long"].includes(item.stage)) { console.error(`${f}: stage must be "early" or "long"`); process.exit(1); }
  if (typeof item.date === "string") item.date = new Date(item.date.length === 10 ? item.date + "T12:00:00" : item.date).getTime();
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveKey"]);
  const aes = await crypto.subtle.deriveKey({ name: "ECDH", public: recipient }, eph.privateKey, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aes, new TextEncoder().encode(JSON.stringify(item)));
  const epk = await crypto.subtle.exportKey("jwk", eph.publicKey);
  const id = "c" + b64(crypto.getRandomValues(new Uint8Array(9))).replace(/[^A-Za-z0-9]/g, "");
  inbox.items.push({ id, t: Date.now(), to: x.slice(0, 12), epk: { x: epk.x, y: epk.y }, iv: b64(iv), ct: b64(ct) });
  console.log(`added ${item.kind} item ${id} from ${f}`);
}
writeFileSync(inboxPath, JSON.stringify(inbox, null, 2) + "\n");
