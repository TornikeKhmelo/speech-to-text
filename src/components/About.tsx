export default function About() {
  return (
    <section id="about" className="px-6 py-20 md:px-12 lg:px-24 border-t border-zinc-800/60">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold text-zinc-100">
              Transforming ideas into exceptional digital experiences
            </h2>
            <p className="mt-4 text-zinc-400 leading-relaxed">
              I focus on clean architecture, performance, and user experience. From SaaS platforms to interactive web apps, I bring ideas to life with modern JavaScript, React, and TypeScript.
            </p>
          </div>
          <div className="flex gap-8">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-emerald-400/90">4+</div>
              <div className="text-sm text-zinc-500 mt-1">Years Experience</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-emerald-400/90">15+</div>
              <div className="text-sm text-zinc-500 mt-1">Projects Completed</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
