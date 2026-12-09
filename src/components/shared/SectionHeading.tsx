import type { ReactNode } from "react";
import { Badge, Heading, Text } from "@/components/astryx";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  eyebrowVariant?: "neutral" | "orange" | "purple" | "teal" | "yellow";
  title: string;
  subtitle?: string;
  align?: "start" | "center";
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  eyebrowVariant = "orange",
  title,
  subtitle,
  align = "start",
  action,
  className,
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        isCentered
          ? "items-center text-center mx-auto max-w-2xl"
          : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-2", isCentered && "items-center")}>
        {eyebrow ? (
          <div className="w-fit">
            <Badge label={eyebrow} variant={eyebrowVariant} />
          </div>
        ) : null}
        <Heading
          level={2}
          type="display-2"
          justify={isCentered ? "center" : "start"}
          textWrap="balance"
        >
          {title}
        </Heading>
        {subtitle ? (
          <Text
            as="p"
            type="large"
            color="secondary"
            justify={isCentered ? "center" : "start"}
            textWrap="pretty"
          >
            {subtitle}
          </Text>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
