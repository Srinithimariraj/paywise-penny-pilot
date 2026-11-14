export function validateDemoPhone(phone: string) {
  if (!/^000000\d{4}$/.test(phone) || phone === "0000000000") throw new Error("Use a fictional demo number from 0000000001 to 0000009999. Real phone numbers are not accepted.");
  return phone;
}