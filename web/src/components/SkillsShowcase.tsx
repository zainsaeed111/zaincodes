import { TechIcon } from "@/components/brand/TechIcon";
import { Reveal } from "@/components/motion/Reveal";

type Category = { id: number; title: string; skills: Array<{ id: number; name: string }> };

const groups = [
  {
    name: "Android",
    tools: ["Kotlin", "Java", "MVVM", "Hilt", "Retrofit", "Media3 ExoPlayer", "WorkManager"],
  },
  {
    name: "Flutter",
    tools: ["Flutter", "Dart", "Riverpod", "GetX", "Provider", "go_router", "Dio", "Clean Architecture"],
  },
  {
    name: "Web & Cross-Platform",
    tools: ["React Native", "Expo", "React", "TypeScript", "Next.js", "Cloudflare Workers", "D1", "Drizzle"],
  },
  {
    name: "Integrations & Tools",
    tools: ["REST APIs", "Firebase", "Stripe", "Socket.IO", "Git", "GitHub Actions", "Postman", "Cursor", "Google Antigravity"],
  },
];

// Exclude legacy or unconfirmed skills from rendering if stale DB rows exist.
const excludedSkills = new Set([
  "android (kotlin)",
  "flutter & dart",
  "android (java)",
  "java spring boot",
  "firebase & push notifications",
  "node.js / express",
  "node.js",
  "node.js backend",
  "react & next.js",
  "wordpress",
  "html5 / css3 / js",
  "vs code & cursor ai",
  "git & github",
  "android studio & gradle",
  "jetpack compose",
  "coroutines",
  "flow",
  "coroutines/flow",
  "room",
  "unit testing",
  "crashlytics",
  "prisma",
  "desktop apps",
  "twilio",
]);

const core = new Set(groups.flatMap((group) => group.tools.map((tool) => tool.toLowerCase())));

export function SkillsShowcase({ categories }: { categories: Category[] }) {
  const additional = [
    ...new Set(categories.flatMap((category) => category.skills.map((skill) => skill.name.trim()))),
  ].filter((tool) => tool && !core.has(tool.toLowerCase()) && !excludedSkills.has(tool.toLowerCase()));
  const stack = additional.length ? [...groups, { name: "Additional tools", tools: additional }] : groups;

  return (
    <section className="home-section stack-section" id="skills" aria-labelledby="stack-title">
      <div className="container">
        <div className="home-section-head">
          <p className="mono-label">Skills</p>
          <h2 id="stack-title">Verified technical stack</h2>
        </div>
        <div className="stack-groups">
          {stack.map(({ name, tools }, index) => (
            <Reveal key={name} delay={Math.min(index * 0.05, 0.2)} y={14}>
              <section className="stack-group">
                <h3>{name}</h3>
                <ul>
                  {tools.map((tool) => (
                    <li key={tool} className="tool-chip">
                      <TechIcon name={tool} size={20} />
                      {tool}
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
