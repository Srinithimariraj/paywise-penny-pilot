export interface UpiRecipient { name: string; upiId: string; amount?: number | undefined; merchantCode?: string | undefined; merchantId?: string | undefined; note?: string | undefined }

export function amountToPaise(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) throw new Error("Enter a positive amount with up to two decimal places.");
  const paise = Math.round(Number(value) * 100);
  if (!Number.isSafeInteger(paise) || paise <= 0) throw new Error("Enter an amount greater than ₹0.");
  return paise;
}

export function parseUpi(raw: string): UpiRecipient {
  let uri: URL;
  try { uri = new URL(raw.trim()); } catch { throw new Error("This QR code does not contain a valid UPI payment."); }
  if (uri.protocol !== "upi:" || uri.hostname !== "pay" || (uri.pathname && uri.pathname !== "/")) throw new Error("Only UPI payment QR codes are accepted.");
  for (const key of ["pa", "pn", "am", "cu"]) if (uri.searchParams.getAll(key).length > 1) throw new Error("This QR code contains conflicting payment details.");
  const upiId = uri.searchParams.get("pa")?.trim() ?? "";
  const name = uri.searchParams.get("pn")?.trim() || upiId;
  if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(upiId) || upiId.length > 254 || name.length > 120) throw new Error("The QR code has an invalid recipient UPI ID or name.");
  const currency = uri.searchParams.get("cu");
  if (currency && currency !== "INR") throw new Error("Only INR payments are supported in this demo.");
  const amount = uri.searchParams.get("am");
  return { name, upiId, amount: amount === null ? undefined : amountToPaise(amount) / 100, merchantCode: uri.searchParams.get("mc") ?? undefined, merchantId: uri.searchParams.get("mid") ?? undefined, note: uri.searchParams.get("tn") ?? undefined };
}