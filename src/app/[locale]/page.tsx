import { setRequestLocale } from "next-intl/server";
import { CategorySection } from "@/features/home/components/CategorySection";
import { FAQSection } from "@/features/home/components/FAQSection";
import { FeaturedExperiences } from "@/features/home/components/FeaturedExperiences";
import { HeroSection } from "@/features/home/components/HeroSection";
import { Testimonials } from "@/features/home/components/Testimonials";
import { WhyChooseUs } from "@/features/home/components/WhyChooseUs";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <CategorySection />
      <FeaturedExperiences />
      <WhyChooseUs />
      <Testimonials />
      <FAQSection />
    </>
  );
}
