import Image from "next/image";
export function BrandLogo({
  large = false,
  src,
}: {
  src: string;
  large?: boolean;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-2.5 ${large ? "gap-4" : ""}`}
    >
      <Image
        src={src}
        unoptimized
        alt=""
        width={large ? 100 : 58}
        height={large ? 72 : 42}
        className="object-contain shrink-0"
        priority={!large}
      />
      <span
        className={`brand-wordmark flex flex-col leading-none ${large ? "text-3xl" : "text-xl"}`}
      >
        <span className="font-bold text-[#ff8600]">
          BKK <span className="font-normal">by</span>
        </span>
        <span
          className={`font-bold tracking-tight text-[#004c9e] ${large ? "text-4xl" : "text-2xl"}`}
        >
          TukTuk
        </span>
      </span>
    </span>
  );
}
