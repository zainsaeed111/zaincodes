import { Reveal } from "@/components/motion/Reveal";

const practices = [
  [
    "Mobile apps (Flutter & Android Kotlin)",
    "I build cross-platform products with Flutter and native Android apps with Kotlin—covering Media3 video playback, offline storage, push notifications, and reliable Play Store releases.",
  ],
  [
    "Full-stack, micro-SaaS & admin backends",
    "From Next.js interfaces and PostgreSQL schemas to REST APIs, custom admin dashboards, and AI-enabled micro-SaaS workflows, I take products from architecture to cloud deployment.",
  ],
  [
    "Code review & remote engineering velocity",
    "I pair modern AI-assisted development workflows with strict manual code review, automated tests, and GitHub Actions CI—delivering predictable milestones for remote teams worldwide.",
  ],
];

export function HowIWork() {
  return (
    <section className="home-section practice-section" aria-labelledby="practice-title">
      <div className="container">
        <div className="home-section-head">
          <p className="mono-label">Process</p>
          <h2 id="practice-title">How I work</h2>
        </div>
        <div className="practice-notes">
          {practices.map(([title, copy], index) => (
            <Reveal key={title} className="practice-item" delay={Math.min(index * 0.06, 0.18)} y={14}>
              <article>
                <span className="practice-number" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
