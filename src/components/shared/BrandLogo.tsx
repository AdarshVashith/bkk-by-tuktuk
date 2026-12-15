import Image from "next/image";
export function BrandLogo({
  large = false,
  inverted = false,
  src,
}: {
  src: string;
  large?: boolean;
  inverted?: boolean;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center ${large ? "gap-3" : "gap-2"}`}
    >
      <Image
        src={src}
        unoptimized
        alt=""
        width={large ? 100 : 58}
        height={large ? 72 : 42}
        className={large ? "h-auto w-16 shrink-0 sm:w-[100px]" : "h-auto w-12 shrink-0 sm:w-[58px]"}
        priority={!large}
      />
      <span
        className={`brand-wordmark whitespace-nowrap leading-none tracking-tight ${large ? "text-2xl sm:text-3xl" : "text-lg sm:text-2xl xl:text-xl 2xl:text-2xl"}`}
      >
        <span className="font-bold text-[#ff8600]">
          BKK <span className="font-normal">by</span>
        </span>{" "}
        <span
          className={`font-bold transition-colors duration-300 ${
            inverted ? "text-white" : "text-[#004c9e]"
          }`}
        >
          TukTuk
        </span>
      </span>
    </span>
  );
}
