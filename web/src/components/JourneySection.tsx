import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";

type Experience = {
  id: number;
  title: string;
  company?: string | null;
  location?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  summary?: string | null;
};

type Education = {
  id: number;
  school: string;
  degree?: string | null;
  field?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  summary?: string | null;
};

function stripLocationFromCompany(company?: string | null, location?: string | null) {
  if (!company) return "";
  if (!location) return company;
  const cleaned = company.replace(new RegExp(`,\\s*${location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"), "");
  return cleaned.trim() || company;
}

function dateLine(e: Experience) {
  if (e.startDate || e.endDate) {
    return [e.startDate, e.endDate].filter(Boolean).join(" – ");
  }
  if (e.summary && /–|-|Present|20\d{2}/i.test(e.summary) && e.summary.length < 80) {
    return e.summary;
  }
  return null;
}

function responsibility(e: Experience) {
  const dates = dateLine(e);
  if (e.summary && dates && e.summary.trim() === dates.trim()) return null;
  if (e.summary && dates && e.summary.includes(dates) && e.summary.length < 100) return null;
  return e.summary;
}

function parseEducation(e: Education) {
  const degree = (e.degree || "").trim();
  const raw = (e.school || "").trim();
  let dates = [e.startDate, e.endDate].filter(Boolean).join(" – ");
  let location = "";
  let institution = raw;

  const paren = institution.match(/\(([^)]*20\d{2}[^)]*)\)\s*$/);
  if (paren) {
    dates = dates || paren[1].replace(/\s+/g, " ").trim();
    institution = institution.replace(paren[0], "").trim();
  }

  if (degree) {
    institution = institution
      .replace(new RegExp(`^${degree.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"), "")
      .replace(/^[\s—–\-|,:]+/, "")
      .trim();
  } else {
    const split = institution.split(/\s+[—–-]\s+/);
    if (split.length >= 2) {
      return {
        degree: split[0].trim(),
        institution:
          split
            .slice(1)
            .join(" — ")
            .replace(/,\s*([^,]+)$/, (_, loc) => {
              location = loc.trim();
              return "";
            })
            .trim() || split.slice(1).join(" — "),
        location,
        dates,
        field: e.field || null,
        summary: null as string | null,
      };
    }
  }

  const parts = institution.split(/,\s*/);
  if (parts.length > 1) {
    const last = parts[parts.length - 1];
    if (/lahore|pakistan|karachi|islamabad|campus/i.test(last) && last.length < 48) {
      location = last;
      institution = parts.slice(0, -1).join(", ").trim();
    }
  }

  const looksLikeDump =
    !e.summary ||
    e.summary === e.school ||
    e.summary === raw ||
    (degree && e.summary.includes(degree) && institution && e.summary.includes(institution.split(",")[0]));

  return {
    degree: degree || institution,
    institution,
    location,
    dates,
    field: e.field || null,
    summary: looksLikeDump ? null : e.summary,
  };
}

export function JourneySection({
  experience,
  education,
  projects,
}: {
  experience: Experience[];
  education: Education[];
  projects: Array<{ slug: string; title: string }>;
}) {
  const roles = experience.map((entry) => ({
    key: `work-${entry.id}`,
    title:
      entry.title === "Mobile Application Developer" && entry.company?.includes("Kodex Technologies")
        ? "Full-Stack & Mobile App Developer (Flutter · Android Kotlin)"
        : entry.title,
    place: stripLocationFromCompany(entry.company, entry.location),
    dates: dateLine(entry)?.replace(/\s*\(\d+\+ Years\)/i, "") || "Sep 2022 – Present",
    summary: responsibility(entry),
  }));
  const degrees = education.map((entry) => {
    const { degree, institution, dates, summary } = parseEducation(entry);
    const seeded = institution.includes("Superior University") || entry.school.includes("Superior University");
    return {
      key: `study-${entry.id}`,
      title: seeded && !entry.field ? "BS Computer Science" : [degree, entry.field].filter(Boolean).join(" · "),
      place: seeded ? "Superior University" : institution,
      dates: dates || "2019 – 2023",
      summary,
    };
  });
  const roleRecords = roles.length
    ? roles
    : [
        {
          key: "role",
          title: "Full-Stack & Mobile App Developer (Flutter · Android Kotlin)",
          place: "Kodex Technologies",
          dates: "Sep 2022 – Present",
          summary: null,
        },
      ];
  const degreeRecords = degrees.length
    ? degrees
    : [
        {
          key: "degree",
          title: "BS Computer Science",
          place: "Superior University",
          dates: "2019 – 2023",
          summary: null,
        },
      ];
  const projectNames = [
    "campus-insight-ii-skans",
    "foxtserve",
    "foxtinn-hotel-operations",
    "baby-sos-childcare",
  ];
  const milestones = projectNames.flatMap((slug) => projects.filter((project) => project.slug === slug));

  return (
    <section className="home-section experience-section" id="experience" aria-labelledby="experience-title">
      <div className="container">
        <div className="home-section-head">
          <p className="mono-label">Background</p>
          <h2 id="experience-title">Experience &amp; education</h2>
        </div>

        <div className="journey-split">
          <Reveal className="journey-block" y={14}>
            <p className="mono-label journey-group-label">Experience</p>
            <ol className={`resume-timeline ${milestones.length ? "resume-timeline--two" : "resume-timeline--single"}`}>
              {roleRecords.map((record) => (
                <li key={record.key}>
                  <p className="mono-label">{record.dates}</p>
                  <div>
                    <h3>{record.title}</h3>
                    {record.place && record.place !== record.title ? <p>{record.place}</p> : null}
                    {record.summary ? <p>{record.summary}</p> : null}
                  </div>
                </li>
              ))}
              {milestones.length ? (
                <li className="resume-milestones">
                  <div>
                    <h3>Featured project milestones</h3>
                    <ul>
                      {milestones.map((project) => (
                        <li key={project.slug}>
                          <Link className="text-link" href={`/portfolio/${project.slug}`}>
                            {project.title} <span aria-hidden>↗</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ) : null}
            </ol>
          </Reveal>

          <Reveal className="journey-block" delay={0.08} y={14}>
            <p className="mono-label journey-group-label">Education</p>
            <ol className={`resume-timeline ${degreeRecords.length > 1 ? "resume-timeline--two" : "resume-timeline--single"}`}>
              {degreeRecords.map((record) => (
                <li key={record.key}>
                  <p className="mono-label">{record.dates}</p>
                  <div>
                    <h3>{record.title}</h3>
                    {record.place && record.place !== record.title ? <p>{record.place}</p> : null}
                    {record.summary ? <p>{record.summary}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
