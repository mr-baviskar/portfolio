import { useState } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { profile } from "@/data/profile";
import { Reveal } from "@/components/ui/Reveal";

// Optional: set a form endpoint (Formspree/EmailJS/serverless) to POST to.
// When empty, the form falls back to a mailto: draft.
const ENDPOINT = "";

export function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in all fields.");
      return;
    }
    setSending(true);
    try {
      if (ENDPOINT) {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Request failed");
      } else if (profile.email) {
        const subject = encodeURIComponent(`Portfolio contact from ${form.name}`);
        const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
        window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      } else {
        throw new Error("No contact endpoint configured");
      }
      toast.success("Message sent successfully!");
      setForm({ name: "", email: "", message: "" });
    } catch {
      toast.error("Could not send message. Please try again or reach out on LinkedIn.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="relative scroll-mt-11 px-6 py-16" style={{ fontFamily: "'Quicksand', ui-sans-serif, system-ui" }}>
      <div className="mx-auto max-w-3xl">
        <Reveal y={40}>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground md:text-base">
            Contact
          </p>
          <p className="mb-8 text-lg font-semibold text-foreground/60 md:text-xl">
            Feel free to reach out — I'm happy to connect.
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                value={form.name}
                onChange={update("name")}
                placeholder="Your name"
                aria-label="Your name"
                className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-foreground/40"
              />
              <input
                type="email"
                value={form.email}
                onChange={update("email")}
                placeholder="Your email"
                aria-label="Your email"
                className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-foreground/40"
              />
            </div>
            <textarea
              value={form.message}
              onChange={update("message")}
              placeholder="Your message"
              aria-label="Your message"
              rows={5}
              className="w-full resize-y rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-foreground/40"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending…" : "Send message"}
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
