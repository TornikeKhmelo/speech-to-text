"use client";

import { useState } from "react";

const links = [
  { label: "Email", href: "mailto:your@email.com", value: "your@email.com" },
  { label: "Phone", href: "tel:+995XXXXXXXX", value: "+995 XXX XXX XXX" },
  { label: "GitHub", href: "https://github.com/yourusername", value: "@yourusername" },
  { label: "LinkedIn", href: "https://linkedin.com/in/yourprofile", value: "Your Name" },
];

export default function Contact() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <section id="contact" className="px-6 py-20 md:px-12 lg:px-24 border-t border-zinc-800/60">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-semibold text-zinc-100 mb-2">
          Get in Touch
        </h2>
        <p className="text-zinc-500 mb-12">
          Let&apos;s build something extraordinary
        </p>
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-sm font-medium text-zinc-400 mb-4">Contact Information</h3>
            <ul className="space-y-3">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.href.startsWith("http") ? "_blank" : undefined}
                    rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="text-zinc-300 hover:text-emerald-400/90 transition-colors underline underline-offset-4"
                  >
                    {link.label}
                    <span className="text-zinc-500 ml-2">{link.value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium text-zinc-400 mb-4">Send a Message</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm text-zinc-500 mb-1.5">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="w-full rounded-lg border border-zinc-700/60 bg-zinc-900/50 px-4 py-2.5 text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm text-zinc-500 mb-1.5">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full rounded-lg border border-zinc-700/60 bg-zinc-900/50 px-4 py-2.5 text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm text-zinc-500 mb-1.5">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  required
                  className="w-full rounded-lg border border-zinc-700/60 bg-zinc-900/50 px-4 py-2.5 text-zinc-100 placeholder-zinc-500 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 resize-none"
                  placeholder="Your message"
                />
              </div>
              <button
                type="submit"
                disabled={sent}
                className="rounded-lg bg-emerald-500/20 px-5 py-2.5 text-sm font-medium text-emerald-400 hover:bg-emerald-500/30 transition-colors disabled:opacity-50"
              >
                {sent ? "Sent" : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
