const items = [
  {
    num: "01",
    title: "Front-End Development",
    desc: "Building scalable and high-performance web applications using React, Next.js, TypeScript, and modern JavaScript frameworks with clean code practices and responsive design.",
  },
  {
    num: "02",
    title: "UI/UX Implementation",
    desc: "Creating modern, responsive interfaces with TailwindCSS, SASS, and component libraries. Implementing pixel-perfect designs with focus on user experience and accessibility.",
  },
  {
    num: "03",
    title: "State Management",
    desc: "Implementing robust state management solutions using Redux, Context API, and React Query. Optimizing data flow and performance for complex applications.",
  },
  {
    num: "04",
    title: "Performance Optimization",
    desc: "Enhancing application performance through code splitting, lazy loading, caching strategies, and modern web optimization techniques using tools like Lighthouse.",
  },
];

export default function Expertise() {
  return (
    <section id="expertise" className="px-6 py-20 md:px-12 lg:px-24 border-t border-zinc-800/60 bg-zinc-950/30">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-semibold text-zinc-100 mb-2">
          My Expertise
        </h2>
        <p className="text-zinc-500 mb-12">
          Transforming ideas into exceptional digital experiences
        </p>
        <div className="space-y-10">
          {items.map((item) => (
            <div key={item.num} className="group">
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <span className="font-mono text-zinc-500 text-sm shrink-0">{item.num}</span>
                <div>
                  <h3 className="text-lg font-semibold text-zinc-100 group-hover:text-emerald-400/90 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-zinc-400 text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
