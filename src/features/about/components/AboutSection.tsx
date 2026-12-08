import { Brain, Layers, ShieldCheck, Zap } from "lucide-react";

const PILLARS = [
  {
    index: "01",
    title: "Type-Safe Systems",
    stack: "Next.js 15 · React 19 · NestJS",
    icon: Layers,
    quadClass: "about-quad-1",
  },
  {
    index: "02",
    title: "Applied & Agentic AI",
    stack: "AWS Bedrock · LangGraph · RAG",
    icon: Brain,
    quadClass: "about-quad-2",
  },
  {
    index: "03",
    title: "Mobile & Real-Time",
    stack: "React Native · WebRTC · Sockets",
    icon: Zap,
    quadClass: "about-quad-3",
  },
  {
    index: "04",
    title: "Production Rigor",
    stack: "85%+ Coverage · CI/CD Gates",
    icon: ShieldCheck,
    quadClass: "about-quad-4",
  },
] as const;

export function AboutSection() {
  return (
    <section
      id="about"
      className="w-full py-12 sm:py-18 px-4 sm:px-6 md:px-8 bg-theme-base text-theme-primary relative border-t border-theme-border/80 transition-colors duration-300 max-w-full overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Concise Statement */}
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-3 text-[11px] sm:text-xs font-mono uppercase tracking-widest text-theme-accent font-medium mb-4">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>About</span>
            <span className="text-theme-border">•</span>
            <span className="text-theme-muted normal-case tracking-normal">
              SDE 1 at NetTantra Technologies · 3+ YOE
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-[40px] font-black font-sans text-theme-primary tracking-tight leading-[1.16] mb-3.5">
            I engineer <span className="text-theme-accent">scalable full-stack</span> and{" "}
            <span className="text-theme-accent">applied AI systems</span> built for real production loads.
          </h2>

          <p className="text-sm sm:text-base text-theme-secondary font-light leading-relaxed max-w-2xl">
            From zero-dependency agentic copilot SDKs and hybrid pgvector RAG engines to low-latency WebRTC platforms and cross-platform React Native apps.
          </p>
        </div>

        {/* Animated 4-Pillar Hairline Strip */}
        <div className="relative mt-8 sm:mt-10 pt-6 border-t border-theme-border/70 overflow-hidden">
          <div
            aria-hidden="true"
            className="about-scan-beam pointer-events-none absolute top-0 left-0 h-px w-32 bg-gradient-to-r from-transparent via-theme-accent to-transparent"
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;

              return (
                <div
                  key={pillar.index}
                  className={`about-quad ${pillar.quadClass} group/quad relative`}
                >
                  <div className="flex items-center gap-2 text-theme-accent mb-1.5">
                    <Icon
                      size={14}
                      strokeWidth={1.9}
                      className="group-hover/quad:scale-110 transition-transform duration-200"
                    />
                    <span className="text-[11px] font-mono text-theme-muted tabular-nums">
                      {pillar.index}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-[15px] font-bold font-sans text-theme-primary group-hover/quad:text-theme-accent transition-colors">
                    {pillar.title}
                  </h3>

                  <p className="text-[11px] sm:text-xs font-mono text-theme-muted mt-0.5">
                    {pillar.stack}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiet Credential Line */}
        <p className="mt-6 pt-4 border-t border-theme-border/40 text-[11px] sm:text-xs font-mono text-theme-muted">
          MCA (2021–2023) · USBM &amp; BSc Computer Science · Utkal University · Bhubaneswar, India
        </p>
      </div>
    </section>
  );
}
