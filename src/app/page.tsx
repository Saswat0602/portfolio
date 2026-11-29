import { Hero } from "@/features/home/components/Hero";
import { TechMarquee } from "@/components/ui/TechMarquee";
import { WorkSection } from "@/features/projects/components/WorkSection";
import { CodebaseLanguageStrip } from "@/features/projects/components/CodebaseLanguageStrip";
import { CareerSection } from "@/features/about/components/CareerSection";
import { TechStack } from "@/features/about/components/TechStack";
import { ContactSection } from "@/features/contact/components/ContactSection";
import { Preloader } from "@/components/loaders";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { CompanionReactionProvider } from "@/features/companion/context/CompanionReactionContext";
import { CompanionCornerWidget } from "@/features/companion/components/CompanionCornerWidget";

export default function Home() {
  return (
    <Preloader>
      <CompanionReactionProvider>
        <main className="bg-theme-base text-theme-primary min-h-screen transition-colors duration-300">
          {/* 1. Hero with Interactive 32px Dot Grid Drift & Animated Metric Counters */}
          <Hero />

          {/* 2. Infinite Dual-Track Tech Marquee */}
          <ScrollReveal>
            <TechMarquee />
          </ScrollReveal>

          {/* 3. Full-Stack & Applied AI Capabilities */}
          <ScrollReveal>
            <TechStack />
          </ScrollReveal>

          {/* 3b. Mobile Clean Impact Summary (plain-English, zero boxes) */}
          <ScrollReveal className="md:hidden px-4 py-8 bg-theme-base border-t border-theme-border/60">
            <div className="grid grid-cols-3 gap-3 text-left">
              <div>
                <span className="text-xl font-black font-sans text-theme-primary block tracking-tight">
                  3+ yrs
                </span>
                <span className="text-[11px] font-mono text-theme-muted leading-snug block mt-0.5">
                  Production apps
                </span>
              </div>
              <div>
                <span className="text-xl font-black font-sans text-theme-accent block tracking-tight">
                  60%
                </span>
                <span className="text-[11px] font-mono text-theme-muted leading-snug block mt-0.5">
                  Faster delivery
                </span>
              </div>
              <div>
                <span className="text-xl font-black font-sans text-theme-primary block tracking-tight">
                  100+
                </span>
                <span className="text-[11px] font-mono text-theme-muted leading-snug block mt-0.5">
                  AI courses live
                </span>
              </div>
            </div>
          </ScrollReveal>

          {/* 4. Selected Production Projects (Orbito, ReviewSage AI, Shomes, Oryn UI, etc.) */}
          <WorkSection />

          {/* 4b. Desktop Codebase Language Distribution Strip near Projects */}
          <ScrollReveal className="hidden md:block max-w-7xl mx-auto px-6 lg:px-8 pb-12">
            <CodebaseLanguageStrip />
          </ScrollReveal>

          {/* 5. Career Chronology at NetTantra Technologies */}
          <ScrollReveal>
            <CareerSection />
          </ScrollReveal>

          {/* 6. Contact Section */}
          <ScrollReveal>
            <ContactSection />
          </ScrollReveal>
        </main>
        <CompanionCornerWidget />
      </CompanionReactionProvider>
    </Preloader>
  );
}
