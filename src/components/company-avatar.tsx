import Image from "next/image";
import { initials } from "@/lib/format";
import { publicStorageUrl } from "@/lib/site";

export function CompanyAvatar({ name, logoPath, size = 48 }: { name: string; logoPath?: string | null; size?: number }) {
  const src = publicStorageUrl("logos", logoPath);
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-xl border border-line bg-white object-contain"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-xl bg-blue-50 font-display font-bold text-blue"
      style={{ width: size, height: size, fontSize: size / 2.8 }}
    >
      {initials(name)}
    </div>
  );
}
