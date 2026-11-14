import { describe, expect, it } from "vitest";
import { amountToPaise, parseUpi } from "@/lib/upi";

describe("UPI demo safety rules", () => {
  it("extracts recipient and merchant details from UPI QR data", () => {
    expect(parseUpi("upi://pay?pa=shop@upi&pn=Corner%20Shop&mc=5411&mid=M123&am=125.50&cu=INR")).toEqual({ name: "Corner Shop", upiId: "shop@upi", amount: 125.5, merchantCode: "5411", merchantId: "M123", note: undefined });
  });
  it("leaves an unspecified amount editable", () => {
    expect(parseUpi("upi://pay?pa=person@bank&pn=Person").amount).toBeUndefined();
  });
  it("keeps a specified QR amount fixed", () => {
    expect(parseUpi("upi://pay?pa=person@bank&am=348").amount).toBe(348);
  });
  it("rejects a non-UPI link instead of initiating a transfer", () => {
    expect(() => parseUpi("https://example.com/pay")).toThrow("Only UPI");
  });
  it("validates UPI IDs", () => {
    expect(() => parseUpi("upi://pay?pa=invalid")).toThrow("invalid recipient");
  });
  it("rejects conflicting recipients", () => {
    expect(() => parseUpi("upi://pay?pa=alice@upi&pa=bob@upi")).toThrow("conflicting");
  });
  it("uses exact paise for balance deductions", () => { expect(amountToPaise("125.50")).toBe(12550); });
  it("rejects negative and zero payments", () => {
    expect(() => amountToPaise("-1")).toThrow(); expect(() => amountToPaise("0")).toThrow();
  });
  it("rejects fractional paise", () => { expect(() => amountToPaise("12.345")).toThrow(); });
  it("rejects non-INR QR amounts", () => { expect(() => parseUpi("upi://pay?pa=a@upi&cu=USD&am=1")).toThrow("INR"); });
});