export const SAFE_SEND_SECONDS = 300;
export function maskName(name: string) {
  return name.trim().split(/\s+/).map(word => `${Array.from(word)[0] ?? ""}****`).join(" ");
}
export function maskPhone(phone: string) { return `XXXXXX${phone.slice(-4)}`; }
export function validatePin(pin: string) {
  if (!/^\d{4}$/.test(pin)) throw new Error("Enter a 4-digit demo PIN.");
  return pin;
}
export function validatePaymentOtp(otp: string) {
  if (!/^\d{6}$/.test(otp)) throw new Error("Enter the 6-digit payment OTP.");
  return otp;
}
export function remainingSeconds(expiresAt: string, now = Date.now()) {
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000));
}
export function countdown(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}