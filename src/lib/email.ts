// Sends one email through Resend. It never throws: a failed email must
// never stop an order from being placed.
type EmailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

const DEFAULT_FROM = "The Puja Store <onboarding@resend.dev>";

export async function sendEmail(input: EmailInput): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("email skipped: RESEND_API_KEY is not set");
    return false;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || DEFAULT_FROM,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("email failed", res.status, detail.slice(0, 300));
      return false;
    }
    return true;
  } catch (e) {
    console.error("email failed", e);
    return false;
  } finally {
    clearTimeout(timer);
  }
}