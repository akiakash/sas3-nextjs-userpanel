export const PHONE = "+81 80-3723-7007";
export const PHONE_HREF = "tel:+818037237007";
export const OFFICE_PHONE = "+81 3-6411-7501";
export const OFFICE_PHONE_HREF = "tel:+81364117501";
export const OFFICE_HOURS = "Monday to Saturday, 9:00 to 19:00 Japan time";

/** Opens WhatsApp with the message already written. The customer sends it. */
export function whatsappUrl(message?: string): string {
  const base = "https://wa.me/818037237007";
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
