"use client";

export default function Hero() {
  return (
    <section className="relative min-h-[85vh] flex flex-col justify-center px-6 py-20 md:px-12 lg:px-24">
      <div className="max-w-4xl">
        <p className="font-mono text-sm text-zinc-500 mb-2">About Me</p>
        <div className="font-mono text-zinc-400 text-sm md:text-base border border-zinc-700/60 rounded-lg bg-zinc-900/50 p-5 md:p-6 overflow-x-auto">
          <div className="text-zinc-500">tornike — -zsh — 80x24</div>
          <div className="mt-3 space-y-1">
            <div><span className="text-emerald-400/90">1</span><span className="text-zinc-300">// Building digital experiences</span></div>
            <div><span className="text-emerald-400/90">2</span></div>
            <div><span className="text-emerald-400/90">3</span><span className="text-purple-400">const</span> <span className="text-zinc-300">developer = {"{"}</span></div>
            <div className="pl-4"><span className="text-amber-200">name:</span> <span className="text-emerald-300">&apos;Tornike&apos;</span>,</div>
            <div className="pl-4"><span className="text-amber-200">focus:</span> <span className="text-emerald-300">&apos;Digital Experiences&apos;</span>,</div>
            <div className="pl-4"><span className="text-amber-200">status:</span> <span className="text-emerald-300">&apos;Open to work&apos;</span>,</div>
            <div><span className="text-zinc-300">{"}"}</span></div>
            <div></div>
            <div><span className="text-zinc-500">$</span></div>
          </div>
        </div>
        <h1 className="mt-10 text-3xl md:text-4xl lg:text-5xl font-semibold text-zinc-100 leading-tight max-w-2xl">
          Driving measurable growth through thoughtful development
        </h1>
        <p className="mt-6 text-lg text-zinc-400 max-w-2xl leading-relaxed">
          I&apos;m Tornike — a developer crafting fast, scalable, and responsive digital experiences that merge creativity with engineering precision. I specialize in building web applications using React, Next.js, TypeScript, and modern tooling.
        </p>
      </div>
    </section>
  );
}
