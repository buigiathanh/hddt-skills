#!/usr/bin/env node
/**
 * Kiểm tra số tiền trên body tạo hoá đơn.
 * Dùng: node scripts/check-amounts.mjs <file.json>
 */

import { readFile } from "node:fs/promises";

const file = process.argv[2];
if (!file) {
  console.error("Thiếu đường dẫn file JSON.");
  process.exit(1);
}

const invoice = JSON.parse(await readFile(file, "utf8"));
const issues = [];
const near = (a, b) => Math.abs(Number(a) - Number(b)) < 0.000001;

function expectedTax(amount, vatRate) {
  if (vatRate === 5 || vatRate === 8 || vatRate === 10 || vatRate === 3.5) {
    return (amount * vatRate) / 100;
  }
  if (vatRate === 0 || vatRate === -1 || vatRate === -2) return 0;
  return null;
}

if (!Array.isArray(invoice.items) || invoice.items.length === 0) {
  issues.push("items phải là mảng có ít nhất một dòng.");
} else {
  let amountSum = 0;
  let taxSum = 0;
  for (const [index, item] of invoice.items.entries()) {
    const line = index + 1;
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unit_price);
    const before = Number(item.amount_before_discount);
    const discountRate = Number(item.discount_rate);
    const discountAmount = Number(item.discount_amount);
    const amount = Number(item.amount);
    const vatRate = Number(item.vat_rate);
    const taxAmount = Number(item.tax_amount);
    const lineTotal = Number(item.line_total);

    if (invoice.invoice_type === 4) {
      for (const key of [
        "quantity",
        "unit_price",
        "amount_before_discount",
        "discount_amount",
        "amount",
        "tax_amount",
        "line_total",
      ]) {
        if (!near(item[key], 0)) issues.push(`Dòng ${line}: ${key} phải bằng 0 khi điều chỉnh thông tin.`);
      }
      if (item.item_type !== 4) issues.push(`Dòng ${line}: item_type phải bằng 4 khi điều chỉnh thông tin.`);
    } else {
      if (!near(before, quantity * unitPrice)) {
        issues.push(`Dòng ${line}: amount_before_discount nên bằng quantity × unit_price.`);
      }
      const expectedDiscount = (before * discountRate) / 100;
      if (!near(discountAmount, expectedDiscount) && !near(discountAmount, 0) && discountRate === 0) {
        issues.push(`Dòng ${line}: discount_amount không khớp discount_rate.`);
      }
      if (discountRate !== 0 && !near(discountAmount, expectedDiscount)) {
        issues.push(`Dòng ${line}: discount_amount nên bằng amount_before_discount × discount_rate / 100.`);
      }
      if (!near(amount, before - discountAmount)) {
        issues.push(`Dòng ${line}: amount nên bằng amount_before_discount − discount_amount.`);
      }
      const tax = expectedTax(amount, vatRate);
      if (tax === null) {
        issues.push(`Dòng ${line}: vat_rate không nằm trong danh mục.`);
      } else if (!near(taxAmount, tax) && invoice.currency === "VND" && !near(taxAmount, Math.round(tax))) {
        issues.push(`Dòng ${line}: tax_amount không khớp vat_rate.`);
      }
      if (!near(lineTotal, amount + taxAmount)) {
        issues.push(`Dòng ${line}: line_total nên bằng amount + tax_amount.`);
      }
    }

    amountSum += amount;
    taxSum += taxAmount;
  }

  if (!near(invoice.subtotal, amountSum)) issues.push("subtotal không bằng tổng amount của các dòng.");
  if (!near(invoice.tax_total, taxSum)) issues.push("tax_total không bằng tổng tax_amount của các dòng.");

  const fees = Array.isArray(invoice.fees)
    ? invoice.fees.reduce((sum, fee) => sum + Number(fee.amount || 0), 0)
    : 0;
  const total =
    Number(invoice.subtotal) -
    Number(invoice.trade_discount || 0) -
    Number(invoice.other_deduction || 0) +
    Number(invoice.tax_total) +
    fees;
  if (!near(invoice.total, total)) issues.push("total không khớp subtotal, chiết khấu, thuế và phí.");
}

if (invoice.invoice_type === 4) {
  for (const key of ["subtotal", "trade_discount", "other_deduction", "tax_total", "total"]) {
    if (!near(invoice[key], 0)) issues.push(`${key} phải bằng 0 khi điều chỉnh thông tin.`);
  }
}

if (invoice.invoice_type === 0 && invoice.related_invoice_id) {
  issues.push("invoice_type 0 không gửi related_invoice_id.");
}
if (invoice.invoice_type !== 0 && !invoice.related_invoice_id) {
  issues.push("invoice_type khác 0 cần related_invoice_id.");
}

if (issues.length > 0) {
  console.log(JSON.stringify({ ok: false, issues }, null, 2));
  process.exit(1);
}

console.log(JSON.stringify({ ok: true, issues: [] }, null, 2));
