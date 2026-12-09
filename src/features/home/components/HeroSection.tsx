import { getTranslations } from "next-intl/server";
import { HeroStage } from "./HeroStage";

export async function HeroSection() {
  const t = await getTranslations("hero");

  return (
    <HeroStage
      title={t("title")}
      subtitle={t("subtitle")}
      primaryCta={t("primaryCta")}
    />
  );
}
