const jobs = [
  {
    title: "Front End Developer",
    company: "TNET",
    period: "Jul 2024 – Present",
    location: "Tbilisi, Georgia",
    description: "Developed and maintained scalable front-end solutions using Angular and React across multiple high-traffic platforms. Implemented responsive, user-friendly interfaces and collaborated with cross-functional teams.",
    type: "Full-time",
  },
  {
    title: "Software Engineer",
    company: "Vention",
    period: "Dec 2022 – Sep 2024",
    location: "Tbilisi, Georgia",
    description: "Front End development using JavaScript, React, Next.js, and TypeScript.",
    type: "Full-time",
  },
  {
    title: "Software Engineer",
    company: "Quantori",
    period: "Mar 2020 – Nov 2022",
    location: "Tbilisi, Georgia",
    description: "Front End development for life science projects using JavaScript, React, and TypeScript.",
    type: "Full-time",
  },
];

export default function Career() {
  return (
    <section id="career" className="px-6 py-20 md:px-12 lg:px-24 border-t border-zinc-800/60">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-semibold text-zinc-100 mb-2">
          Career Path
        </h2>
        <p className="text-zinc-500 mb-12">
          Professional Journey
        </p>
        <div className="space-y-10">
          {jobs.map((job) => (
            <div
              key={`${job.company}-${job.period}`}
              className="border-l-2 border-zinc-700/60 pl-6 md:pl-8 py-2 hover:border-emerald-500/50 transition-colors"
            >
              <h3 className="text-lg font-semibold text-zinc-100">{job.title}</h3>
              <p className="text-emerald-400/90 font-medium mt-0.5">{job.company}</p>
              <p className="text-sm text-zinc-500 mt-1">
                {job.period}
                <span className="mx-2">·</span>
                {job.location}
              </p>
              <p className="mt-3 text-zinc-400 text-sm leading-relaxed">
                {job.description}
              </p>
              <span className="inline-block mt-2 text-xs text-zinc-500">{job.type}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
