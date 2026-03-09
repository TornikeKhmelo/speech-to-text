const projects = [
  {
    title: "Interplay Learning",
    description: "Building immersive learning platform for skilled trades training. Developed features for always-on immersive training experiences, helping workers get job-ready faster. Worked on responsive interfaces and performance optimization.",
    tags: ["React", "Next.js", "TypeScript"],
  },
  {
    title: "Squid Cloud",
    description: "Squid is a Backend-for-Frontend (BFF) platform that makes it easy for developers to connect data sources and services to the frontend in a secure and scalable way.",
    tags: ["React", "Next.js", "TypeScript"],
  },
  {
    title: "MyHome.ge",
    description: "Developed and maintained scalable front-end solutions for MyHome.ge, one of Georgia's leading high-traffic real estate platforms. Driving data-driven decisions by implementing robust feature flags and A/B testing strategies.",
    tags: ["Angular", "React", "TypeScript"],
  },
  {
    title: "StayHUB",
    description: "Created full-stack application (React/Supabase). Authentication/Authorization. Used advanced patterns such as Compound Component, HOC, Render Props. Client/API Side filtering/sorting. For remote state, React Query.",
    tags: ["React", "Supabase", "React Query"],
  },
];

export default function Projects() {
  return (
    <section id="projects" className="px-6 py-20 md:px-12 lg:px-24 border-t border-zinc-800/60 bg-zinc-950/30">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold text-zinc-100 mb-2">
              Selected Works
            </h2>
            <p className="text-zinc-500">Craft & Code</p>
          </div>
          <a
            href="#projects"
            className="text-sm text-emerald-400/90 hover:text-emerald-400 transition-colors underline underline-offset-4"
          >
            View Archive
          </a>
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.title}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 p-6 hover:border-zinc-700/60 transition-colors"
            >
              <h3 className="text-lg font-semibold text-zinc-100">
                {project.title}
              </h3>
              <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                {project.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-zinc-800/80 px-2.5 py-1 text-xs font-mono text-zinc-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
