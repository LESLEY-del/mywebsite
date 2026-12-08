
const BUSINESS_EMAIL =
    process.env.BUSINESS_EMAIL || "madakabull@gmail.com";

const SITE_URL = (
    process.env.SITE_URL ||
    "https://mywebsite-0wua.onrender.com"
).replace(/\/$/, "");

export async function sendEmail({
    to,
    subject,
    message,
    replyTo
}) {
    if (
        !process.env.BREVO_API_KEY ||
        !process.env.BREVO_SENDER_EMAIL
    ) {
        console.warn("Email service is not configured.");
        return false;
    }

    try {
        const response = await fetch(
            "https://api.brevo.com/v3/smtp/email",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "api-key": process.env.BREVO_API_KEY
                },

                body: JSON.stringify({
                    sender: {
                        name: "TrishPixel Design",
                        email: process.env.BREVO_SENDER_EMAIL
                    },

                    to: [{ email: to }],

                    replyTo: {
                        email: replyTo || BUSINESS_EMAIL
                    },

                    subject,
                    textContent: message
                }),

                signal: AbortSignal.timeout(10000)
            }
        );

        if (!response.ok) {
            console.error(
                "Email provider error:",
                response.status
            );

            return false;
        }

        console.log("Email accepted for delivery.");

        return true;

    } catch (error) {
        console.error("Email request failed:", error.name);

        return false;
    }
}

export async function newEnquiryEmail({
    name,
    email,
    message
}) {
    return sendEmail({
        to: BUSINESS_EMAIL,

        replyTo: email,

        subject: "New enquiry | TrishPixel Design",

        message: `
NEW WEBSITE ENQUIRY

Customer: ${name}
Email: ${email}

Message:
${message}

Open your administration dashboard:
${SITE_URL}/admin/enquiries

TrishPixel Design
        `.trim()
    });
}

export async function customerReplyEmail({
    name,
    email,
    message,
    token
}) {
    const link =
        `${SITE_URL}/thread?token=${encodeURIComponent(token)}`;

    return sendEmail({
        to: email,

        subject: "Your enquiry | TrishPixel Design",

        message: `
Hello ${name},

Thank you for contacting TrishPixel Design.

Our response:

${message}

Continue your conversation here:

${link}

Please keep your conversation link private.

Kind regards,
TrishPixel Design

Phone: 0834771997
Email: ${BUSINESS_EMAIL}
Website: ${SITE_URL}
        `.trim()
    });
}

export async function customerFollowUpEmail({
    name,
    email,
    message
}) {
    return sendEmail({
        to: BUSINESS_EMAIL,

        replyTo: email,

        subject: "Customer follow-up | TrishPixel Design",

        message: `
Customer: ${name}
Email: ${email}

New message:
${message}

Open your administration dashboard:
${SITE_URL}/admin/enquiries
        `.trim()
    });
}
