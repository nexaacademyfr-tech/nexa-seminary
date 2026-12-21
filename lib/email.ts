
import nodemailer from "nodemailer";

type PaymentApprovedEmail = {
  to: string;
  fullName: string;
  registrationCode: string;
  seminarTitle: string;
  amount: string;
  currency: string;
};

export async function sendPaymentApprovedEmail({
  to,
  fullName,
  registrationCode,
  seminarTitle,
  amount,
  currency,
}: PaymentApprovedEmail) {
  const user = process.env.EMAIL_USER;
  const password = process.env.EMAIL_APP_PASSWORD;

  if (!user || !password || !to) {
    throw new Error("Configuration email incomplète.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass: password,
    },
  });

  await transporter.sendMail({
    from: `"NEXA SEMINARY" <${user}>`,
    to,
    subject: "Confirmation de votre paiement - NEXA SEMINARY",
    text: `Bonjour ${fullName},

Nous vous confirmons que votre paiement pour le séminaire "${seminarTitle}" a été approuvé.

Montant : ${amount} ${currency}
Code d'inscription : ${registrationCode}

Votre inscription est maintenant confirmée.

Merci pour votre confiance.

NEXA SEMINARY
La plateforme officielle des séminaires de NEXA Academy`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#263D35;">
        <h2 style="color:#075B48;">NEXA SEMINARY</h2>
        <h3>Paiement approuvé !</h3>
        <p>Bonjour <strong>${fullName}</strong>,</p>
        <p>Nous vous confirmons que votre paiement pour le séminaire
        <strong>${seminarTitle}</strong> a été approuvé.</p>
        <p><strong>Montant :</strong> ${amount} ${currency}</p>
        <p><strong>Code d'inscription :</strong> ${registrationCode}</p>
        <p style="color:#075B48;font-weight:bold;">Votre inscription est maintenant confirmée.</p>
        <p>Merci pour votre confiance.</p>
        <hr />
        <p>NEXA SEMINARY<br />
        La plateforme officielle des séminaires de NEXA Academy</p>
      </div>
    `,
  });
}
