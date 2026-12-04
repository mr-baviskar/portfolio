import { env } from "./env.js";

export function isEmailConfigured(): boolean {
  return Boolean(env.resendApiKey && env.resendFrom);
}

/**
 * Send a contact notification via Resend. Returns false when email is not
 * configured (the message is still persisted in the database).
 */
export async function sendContactEmail(input: {
  name: string;
  email: string;
  message: string;
}): Promise<boolean> {
  if (!isEmailConfigured()) return false;

  const to = env.contactEmail || env.resendFrom!;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.resendFrom,
      to,
      reply_to: input.email,
      subject: `Portfolio contact — ${input.name}`,
      text: `${input.name} <${input.email}>\n\n${input.message}`,
    }),
  });
  return res.ok;
}
