import { useState } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useContent } from "@/content/ContentProvider";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { socialIcon } from "@/components/ui/socialIcon";

export function Contact() {
  const { content } = useContent();
  const [form, setForm] = useState({ name: "", email: "", message: "", company: "" });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const update =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((p) => ({ ...p, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in all fields.");
      return;
    }
    setSending(true);
    try {
      await api.sendContact(form);
      toast.success("Message sent — thank you!");
      setForm({ name: "", email: "", message: "", company: "" });
      setDone(true);
    } catch (err) {
      const msg =
        err instanceof ApiError && err.status === 429
          ? "Too many messages. Please try again later."
          : "Could not send right now. Reach out on LinkedIn instead.";
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  const inputCls =
    "w-full rounded-[calc(var(--radius)-2px)] border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand";

  return (
    <section id="contact" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
      <SectionHeader index="06" eyebrow="contact" title={content.contact.heading} note={content.contact.blurb} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.4fr_0.6fr]">
        <form onSubmit={onSubmit} className="surface space-y-4 p-6" noValidate>
          {/* Honeypot — hidden from humans, tempting to bots. */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            value={form.company}
            onChange={update("company")}
            className="absolute left-[-9999px] h-0 w-0 opacity-0"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="mono-label mb-1.5 block text-muted-foreground">
                name
              </label>
              <input
                id="c-name"
                value={form.name}
                onChange={update("name")}
                placeholder="Your name"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label htmlFor="c-email" className="mono-label mb-1.5 block text-muted-foreground">
                email
              </label>
              <input
                id="c-email"
                type="email"
                value={form.email}
                onChange={update("email")}
                placeholder="you@example.com"
                className={inputCls}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="c-msg" className="mono-label mb-1.5 block text-muted-foreground">
              message
            </label>
            <textarea
              id="c-msg"
              value={form.message}
              onChange={update("message")}
              placeholder="Your message"
              rows={6}
              className={`${inputCls} resize-y`}
              required
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {sending ? "sending…" : "send message"}
          </button>
          {done ? <p className="font-mono text-xs text-brand">status: received · thank you</p> : null}
        </form>

        <div className="space-y-4">
          <div className="surface p-6">
            <p className="mono-label text-muted-foreground">direct</p>
            {content.profile.socials.map((s, i) => {
              const Icon = socialIcon(s.href, s.label);
              return (
                <a
                  key={`${s.label}-${s.href}-${i}`}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-3 flex items-center justify-between gap-2 border-b border-border/60 pb-2 text-sm text-foreground transition-colors last:border-0 hover:text-brand"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-brand" />
                    {s.label}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {s.href.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                  </span>
                </a>
              );
            })}
          </div>
          <div className="surface p-6">
            <p className="mono-label text-muted-foreground">availability</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-foreground">
              <span className="h-2 w-2 rounded-full bg-brand animate-pulse-ring" />
              Open to cloud &amp; DevOps roles
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
