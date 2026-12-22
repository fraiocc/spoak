import { HeroSection } from "@/components/home/HeroSection";
import { ToolsSection } from "@/components/home/ToolsSection";
import { Footer } from "@/components/home/Footer";

export function ToolsHome() {
  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 pb-10 pt-0 sm:px-8 lg:px-10 2xl:px-14 space-y-6">
      <HeroSection />
      <ToolsSection />
      <Footer />
    </div>
  );
}
