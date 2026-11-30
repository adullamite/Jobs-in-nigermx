export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "Jobs in NigerMx";

export const BANK = {
  name: process.env.NEXT_PUBLIC_BANK_NAME ?? "",
  accountName: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME ?? "",
  accountNumber: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER ?? "",
};

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
export const whatsappLink = (text: string) =>
  WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}` : null;

export const AUTO_PUBLISH_AFTER = Number(process.env.AUTO_PUBLISH_AFTER ?? 3);

/** Adverts stay live this long after publishing (or until the deadline, if sooner). */
export const JOB_LIFETIME_DAYS = 30;
export const FEATURE_DAYS = 7;

export const MAX_CV_BYTES = 2 * 1024 * 1024;
export const CV_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const MAX_LOGO_BYTES = 500 * 1024;
export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const RECEIPT_TYPES = ["image/png", "image/jpeg", "application/pdf"];

export function publicStorageUrl(bucket: string, path: string | null | undefined) {
  if (!path) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/${bucket}/${path}`;
}

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";
