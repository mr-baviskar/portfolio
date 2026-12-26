import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowUpRight } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useContent } from "@/content/ContentProvider";
import { Prose } from "@/lib/markdown";
import { Magnetic } from "@/components/ui/magnetic";
import { socialIcon, socialName, socialValue } from "@/components/ui/socialIcon";

/**
 * Contact — mirror of the reference's closing block: a Quicksand "Contact"
 * heading, an emboss-inset form (with a hidden honeypot) and a stack of contact
 * link rows with a nudging arrow. Messages still go through `api.sendContact`.
 */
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
    "emboss-inset w-full rounded-xl border border-border/70 bg-secondary/50 px-5 py-4 text-[16px] font-medium text-foreground outline-none transition-shadow placeholder:font-medium placeholder:text-muted-foreground/70 focus:ring-1 focus:ring-ring";

  return (
    <section
      id="contact"
      className="relative scroll-mt-20 px-6 py-16"
      style={{ fontFamily: "'Quicksand', ui-sans-serif, system-ui" }}
    >
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
        >
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground md:text-base">
            Contact
          </p>
          <Prose
            source={content.contact.blurb}
            className="mb-8 text-lg font-semibold text-foreground/60 md:text-xl"
          />

          <form onSubmit={onSubmit} className="mb-7" noValidate>
            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Name"
                value={form.name}
                onChange={update("name")}
                className={inputCls}
                required
              />
              {/* Honeypot — hidden from humans, bait for bots. */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.company}
                onChange={update("company")}
                className="pointer-events-none absolute -z-10 h-0 w-0 border-0 p-0 opacity-0"
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={update("email")}
                className={inputCls}
                required
              />
            </div>

            <textarea
              placeholder="Message"
              value={form.message}
              onChange={update("message")}
              rows={6}
              className={`${inputCls} mb-6 min-h-[200px] resize-y`}
              required
            />

            <Magnetic>
              <button
                type="submit"
                disabled={sending}
                className="press rounded-xl bg-foreground px-6 py-3 text-base font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {sending ? "Sending..." : "Send message"}
              </button>
            </Magnetic>
            {done ? (
              <p className="mt-3 text-sm font-medium text-muted-foreground">
                Message received — thank you.
              </p>
            ) : null}
          </form>

          <div className="pt-2">
            {(content.profile.footerSocials?.length
              ? content.profile.footerSocials
              : content.profile.socials
            ).map((s, i) => {
              const Icon = socialIcon(s.href, s.label);
              const name = socialName(s.href, s.label);
              const value = socialValue(s.href, s.label);
              return (
                <a
                  key={`${s.label}-${s.href}-${i}`}
                  href={s.href}
                  target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={s.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  className="group flex items-center gap-4 border-b border-border/60 py-4 last:border-b-0"
                >
                  <Icon className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
                  <span className="text-lg font-medium text-foreground transition-opacity group-hover:opacity-80">
                    {name}
                  </span>
                  <span className="ml-auto flex items-center gap-1.5 text-lg font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                    {value}
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </a>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
