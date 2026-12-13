import { getTranslations } from "next-intl/server";
import { HeroStage } from "./HeroStage";

export async function HeroSection({ images }: { images: string[] }) {
  const t = await getTranslations("hero");

  return (
    <HeroStage
      images={images}
      title={t("title")}
      subtitle={t("subtitle")}
      primaryCta={t("primaryCta")}
    />
  );
}
