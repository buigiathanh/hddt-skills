#!/usr/bin/env node
/**
 * Gọi API hoá đơn hddt.dev.
 * Biến môi trường: HDDT_API_KEY, HDDT_APP_ID, HDDT_ENV=sandbox|live, HDDT_TOKEN (tuỳ chọn).
 * Script không in API key hoặc token.
 */

import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const args = process.argv.slice(2);
const command = args[0];

function flag(name) {
  const index = args.indexOf(`--${name}`);
  if (index === -1) return undefined;
  return args[index + 1];
}

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Thiếu biến môi trường ${name}.`);
    process.exit(1);
  }
  return value;
}

function baseUrl() {
  const env = (process.env.HDDT_ENV || "sandbox").toLowerCase();
  if (env === "live") return "https://api.hddt.dev";
  if (env === "sandbox") return "https://sandbox.api.hddt.dev";
  console.error("HDDT_ENV chỉ nhận sandbox hoặc live.");
  process.exit(1);
}

function appHeaders() {
  return {
    "x-api-key": requiredEnv("HDDT_API_KEY"),
    "x-app-id": requiredEnv("HDDT_APP_ID"),
  };
}

async function readBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function request(path, { method = "GET", headers = {}, body, raw = false } = {}) {
  const response = await fetch(`${baseUrl()}${path}`, {
    method,
    headers,
    body,
  });
  if (raw && response.ok) {
    return { response, bytes: Buffer.from(await response.arrayBuffer()) };
  }
  const payload = await readBody(response);
  if (!response.ok) {
    console.error(JSON.stringify({ status: response.status, body: payload }, null, 2));
    process.exit(1);
  }
  return payload;
}

async function invoiceToken() {
  if (process.env.HDDT_TOKEN) return process.env.HDDT_TOKEN;
  const payload = await request("/v1/invoices/token", {
    method: "POST",
    headers: appHeaders(),
  });
  if (!payload?.token) {
    console.error("Không lấy được token hoá đơn.");
    process.exit(1);
  }
  return payload.token;
}

async function invoiceHeaders(extra = {}) {
  return {
    ...appHeaders(),
    Authorization: `Bearer ${await invoiceToken()}`,
    ...extra,
  };
}

function need(name) {
  const value = flag(name);
  if (!value) {
    console.error(`Thiếu --${name}.`);
    process.exit(1);
  }
  return value;
}

function usage() {
  console.error(`Lệnh:
  app
  tax --mst <mst>
  templates [--year 2026]
  quota
  create --file <file.json> [--idempotency <key>]
  list --template <id> [--from yyyy-MM-dd] [--to yyyy-MM-dd] [--number n] [--code uuid] [--kind n] [--status n] [--customer text]
  sign --id <uuid>
  download --id <uuid> --format pdf|xml --out <file>
  delete --id <uuid>`);
}

async function main() {
  if (!command || command === "help" || command === "--help") {
    usage();
    process.exit(command ? 0 : 1);
  }

  if (command === "app") {
    const payload = await request("/v1/apps", { headers: appHeaders() });
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (command === "tax") {
    const mst = encodeURIComponent(need("mst"));
    const payload = await request(`/v1/tax-codes/${mst}`, { headers: appHeaders() });
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (command === "templates") {
    const year = flag("year") || String(new Date().getFullYear());
    const payload = await request(`/v1/invoices/templates?year=${encodeURIComponent(year)}`, {
      headers: await invoiceHeaders(),
    });
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (command === "quota") {
    const payload = await request("/v1/invoices/quota", { headers: await invoiceHeaders() });
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (command === "create") {
    const file = need("file");
    const body = await readFile(file, "utf8");
    JSON.parse(body);
    const payload = await request("/v1/invoices", {
      method: "POST",
      headers: await invoiceHeaders({
        "Content-Type": "application/json",
        "Idempotency-Key": flag("idempotency") || randomUUID(),
      }),
      body,
    });
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (command === "list") {
    const query = new URLSearchParams({ template_id: need("template") });
    const map = {
      from: "issued_from",
      to: "issued_to",
      number: "number",
      code: "invoice_code",
      kind: "invoice_kind",
      status: "status",
      customer: "customer",
    };
    for (const [flagName, queryName] of Object.entries(map)) {
      const value = flag(flagName);
      if (value) query.set(queryName, value);
    }
    const payload = await request(`/v1/invoices?${query.toString()}`, {
      headers: await invoiceHeaders(),
    });
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (command === "sign") {
    const payload = await request("/v1/invoices/sign", {
      method: "POST",
      headers: await invoiceHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ invoice_code: need("id") }),
    });
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (command === "download") {
    const id = encodeURIComponent(need("id"));
    const format = need("format");
    if (format !== "pdf" && format !== "xml") {
      console.error("--format chỉ nhận pdf hoặc xml.");
      process.exit(1);
    }
    const out = need("out");
    const result = await request(`/v1/invoices/${id}/download?format=${format}`, {
      headers: await invoiceHeaders(),
      raw: true,
    });
    await writeFile(out, result.bytes);
    console.log(JSON.stringify({ ok: true, file: out, format, bytes: result.bytes.length }, null, 2));
    return;
  }

  if (command === "delete") {
    const id = encodeURIComponent(need("id"));
    const payload = await request(`/v1/invoices/${id}`, {
      method: "DELETE",
      headers: await invoiceHeaders(),
    });
    console.log(JSON.stringify(payload ?? { ok: true }, null, 2));
    return;
  }

  usage();
  process.exit(1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Không gọi được API.");
  process.exit(1);
});
