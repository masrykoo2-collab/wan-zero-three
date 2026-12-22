import Image from "next/image";

export function BrandMark({ logoUrl }: { logoUrl?: string | null } = {}) {
  return (
    <span className="inline-flex items-center select-none">
      <Image
        src={logoUrl?.trim() || "/images/logo.png"}
        alt="ONE ZERO THREE"
        width={63}
        height={52}
        sizes="(max-width: 640px) 53px, 63px"
        priority
        className="h-11 w-[53px] shrink-0 object-contain sm:h-[52px] sm:w-[63px]"
      />
    </span>
  );
}
