const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const DEFAULT_ADMIN_EMAIL = "arikeadeireoluwa31@gmail.com";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatNairaEmail(amount) {
  const num = Number(amount) || 0;
  return `₦${num.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

export function isBrevoConfigured() {
  return Boolean(process.env.BREVO_API_KEY);
}

function getSenderConfig(settings) {
  return {
    email:
      process.env.BREVO_SENDER_EMAIL ||
      settings?.contact_email ||
      DEFAULT_ADMIN_EMAIL,
    name:
      process.env.BREVO_SENDER_NAME ||
      settings?.store_name ||
      "ArikeCollections",
  };
}

function getAdminRecipient(settings) {
  return (
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    settings?.contact_email ||
    DEFAULT_ADMIN_EMAIL
  );
}

export async function sendBrevoEmail({
  to,
  subject,
  htmlContent,
  replyTo,
  settings,
}) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn("[Brevo] BREVO_API_KEY is not set; skipping email:", subject);
    return { sent: false, skipped: true, reason: "missing_api_key" };
  }

  const recipients = (Array.isArray(to) ? to : [to])
    .filter((r) => r && r.email)
    .map((r) => ({ email: String(r.email).trim(), name: r.name || undefined }));

  if (recipients.length === 0) {
    return { sent: false, skipped: true, reason: "no_recipients" };
  }

  const payload = {
    sender: getSenderConfig(settings),
    to: recipients,
    subject,
    htmlContent,
  };

  if (replyTo?.email) {
    payload.replyTo = {
      email: String(replyTo.email).trim(),
      name: replyTo.name || undefined,
    };
  }

  try {
    const res = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("[Brevo] API error:", res.status, errText);
      return { sent: false, skipped: false, reason: `brevo_${res.status}` };
    }

    const data = await res.json().catch(() => ({}));
    return { sent: true, messageId: data.messageId || null };
  } catch (err) {
    console.error("[Brevo] Network error:", err);
    return { sent: false, skipped: false, reason: "network_error" };
  }
}

function wrapEmailLayout({ title, badge, bodyHtml, settings }) {
  const storeName = escapeHtml(settings?.store_name || "ArikeCollections");
  const whatsapp = escapeHtml(settings?.whatsapp_number || "+2349015151503");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f0f9ff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f0f9ff;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #bae6fd;">
          <tr>
            <td style="background:linear-gradient(135deg,#0369A1 0%,#0284C7 55%,#0EA5E9 100%);padding:28px;color:#ffffff;">
              <p style="margin:0;font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#bae6fd;font-weight:700;">${escapeHtml(badge || storeName)}</p>
              <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;font-weight:800;color:#ffffff;">${escapeHtml(title)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;font-size:14px;line-height:1.65;color:#334155;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f0f9ff;padding:18px 28px;border-top:1px solid #e0f2fe;font-size:12px;color:#475569;">
              <p style="margin:0 0 4px;font-weight:700;color:#0284C7;">${storeName}</p>
              <p style="margin:0;">Need quick assistance? Message us on WhatsApp at <strong>${whatsapp}</strong>.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildItemsTableHtml(order) {
  const items = order.items || [];
  const rows = items
    .map((item) => {
      const variants = [item.selected_size, item.selected_color]
        .filter(Boolean)
        .join(" • ");
      return `<tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;">
          <strong style="color:#0f172a;">${escapeHtml(item.product_name)}</strong>
          ${variants ? `<div style="font-size:12px;color:#64748b;">${escapeHtml(variants)}</div>` : ""}
        </td>
        <td align="center" style="padding:10px 8px;border-bottom:1px solid #e2e8f0;color:#334155;">×${Number(item.quantity) || 1}</td>
        <td align="right" style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#0284C7;">${formatNairaEmail(item.line_total)}</td>
      </tr>`;
    })
    .join("");

  const discountRow =
    Number(order.discount_amount) > 0
      ? `<tr>
          <td colspan="2" align="right" style="padding:6px 8px;color:#059669;font-size:13px;">Promo Discount${order.promo_code ? ` (${escapeHtml(order.promo_code)})` : ""}</td>
          <td align="right" style="padding:6px 8px;color:#059669;font-weight:700;">-${formatNairaEmail(order.discount_amount)}</td>
        </tr>`
      : "";

  const deliveryText =
    order.delivery_method === "pickup"
      ? "Store Pickup (₦0)"
      : Number(order.delivery_fee) > 0
        ? formatNairaEmail(order.delivery_fee)
        : "Confirmed on WhatsApp";

  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:14px 0;font-size:13px;">
    <thead>
      <tr style="background-color:#f0f9ff;">
        <th align="left" style="padding:9px 8px;border-bottom:2px solid #bae6fd;color:#475569;font-size:11px;text-transform:uppercase;">Item</th>
        <th align="center" style="padding:9px 8px;border-bottom:2px solid #bae6fd;color:#475569;font-size:11px;text-transform:uppercase;">Qty</th>
        <th align="right" style="padding:9px 8px;border-bottom:2px solid #bae6fd;color:#475569;font-size:11px;text-transform:uppercase;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
      <tr>
        <td colspan="2" align="right" style="padding:8px 8px 4px;color:#64748b;">Subtotal</td>
        <td align="right" style="padding:8px 8px 4px;font-weight:600;color:#0f172a;">${formatNairaEmail(order.subtotal)}</td>
      </tr>
      ${discountRow}
      <tr>
        <td colspan="2" align="right" style="padding:4px 8px 8px;color:#64748b;">Delivery</td>
        <td align="right" style="padding:4px 8px 8px;font-weight:600;color:#0f172a;">${deliveryText}</td>
      </tr>
      <tr>
        <td colspan="2" align="right" style="padding:10px 8px;border-top:2px solid #bae6fd;font-weight:800;font-size:15px;color:#0f172a;">Total</td>
        <td align="right" style="padding:10px 8px;border-top:2px solid #bae6fd;font-weight:800;font-size:16px;color:#0284C7;">${formatNairaEmail(order.total)}</td>
      </tr>
    </tbody>
  </table>`;
}

export async function sendNewOrderEmails(order, settings) {
  const storeName = settings?.store_name || "ArikeCollections";
  const adminEmail = getAdminRecipient(settings);
  const itemsHtml = buildItemsTableHtml(order);

  const adminBody = `
    <p style="margin:0 0 12px;">A new order has been placed on <strong>${escapeHtml(storeName)}</strong>!</p>
    <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:14px 16px;margin-bottom:16px;">
      <p style="margin:0 0 6px;"><strong>Order Number:</strong> ${escapeHtml(order.order_number)}</p>
      <p style="margin:0 0 6px;"><strong>Customer:</strong> ${escapeHtml(order.customer_name)}</p>
      <p style="margin:0 0 6px;"><strong>Phone:</strong> ${escapeHtml(order.customer_phone)}</p>
      ${order.customer_email ? `<p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(order.customer_email)}</p>` : ""}
      <p style="margin:0 0 6px;"><strong>Fulfillment:</strong> ${order.delivery_method === "pickup" ? "Store Pickup" : `${escapeHtml(order.delivery_address)}, ${escapeHtml(order.delivery_state)}`}</p>
      ${order.notes ? `<p style="margin:0;"><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ""}
    </div>
    ${itemsHtml}
  `;

  const adminPromise = sendBrevoEmail({
    to: { email: adminEmail, name: `${storeName} Admin` },
    replyTo: order.customer_email
      ? { email: order.customer_email, name: order.customer_name }
      : undefined,
    subject: `New Order ${order.order_number} — ${formatNairaEmail(order.total)} (${order.customer_name})`,
    htmlContent: wrapEmailLayout({
      title: `New Order Received: ${order.order_number}`,
      badge: "New Sale Alert",
      bodyHtml: adminBody,
      settings,
    }),
    settings,
  });

  let customerPromise = Promise.resolve({
    sent: false,
    skipped: true,
    reason: "no_customer_email",
  });

  if (order.customer_email) {
    const bankBlock =
      settings?.bank_name && settings?.account_number
        ? `<div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:14px 16px;margin:16px 0;">
            <p style="margin:0 0 6px;font-weight:700;color:#0284C7;">Bank Transfer Details (NGN)</p>
            <p style="margin:0 0 4px;"><strong>Bank:</strong> ${escapeHtml(settings.bank_name)}</p>
            <p style="margin:0 0 4px;"><strong>Account Name:</strong> ${escapeHtml(settings.account_name || storeName)}</p>
            <p style="margin:0;"><strong>Account Number:</strong> ${escapeHtml(settings.account_number)}</p>
          </div>`
        : "";

    const intlPayBlock = settings?.global_config?.intl_payment_details
      ? `<div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:14px 16px;margin:16px 0;">
          <p style="margin:0 0 6px;font-weight:700;color:#0284C7;">${escapeHtml(settings.global_config.intl_payment_label || "International / Mobile Money Option")}</p>
          <p style="margin:0;white-space:pre-line;">${escapeHtml(settings.global_config.intl_payment_details)}</p>
        </div>`
      : "";

    const customerBody = `
      <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(order.customer_name)}</strong>,</p>
      <p style="margin:0 0 12px;">Thank you for shopping with <strong>${escapeHtml(storeName)}</strong>! We have received your order <strong>${escapeHtml(order.order_number)}</strong>.</p>
      ${itemsHtml}
      ${bankBlock}
      ${intlPayBlock}
      <p style="margin:0;">Once you complete your bank transfer, you can upload your receipt directly on your order page or send it on WhatsApp to <strong>${escapeHtml(settings?.whatsapp_number || "+2349015151503")}</strong> with order reference <strong>${escapeHtml(order.order_number)}</strong>.</p>
    `;

    customerPromise = sendBrevoEmail({
      to: { email: order.customer_email, name: order.customer_name },
      replyTo: { email: adminEmail, name: storeName },
      subject: `Order Confirmed: ${order.order_number} — ${storeName}`,
      htmlContent: wrapEmailLayout({
        title: `Thank you for your order, ${order.customer_name}!`,
        badge: `Order ${order.order_number}`,
        bodyHtml: customerBody,
        settings,
      }),
      settings,
    });
  }

  const [adminResult, customerResult] = await Promise.all([
    adminPromise,
    customerPromise,
  ]);
  return { admin: adminResult, customer: customerResult };
}

export async function sendPaymentProofUploadedEmail(order, settings) {
  const storeName = settings?.store_name || "ArikeCollections";
  const adminEmail = getAdminRecipient(settings);

  const bodyHtml = `
    <p style="margin:0 0 12px;">Customer <strong>${escapeHtml(order.customer_name)}</strong> uploaded a bank transfer receipt for order <strong>${escapeHtml(order.order_number)}</strong>.</p>
    <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:14px 16px;margin-bottom:14px;">
      <p style="margin:0 0 6px;"><strong>Order Number:</strong> ${escapeHtml(order.order_number)}</p>
      <p style="margin:0 0 6px;"><strong>Amount Due:</strong> ${formatNairaEmail(order.total)}</p>
      <p style="margin:0 0 6px;"><strong>Customer Phone:</strong> ${escapeHtml(order.customer_phone)}</p>
      ${order.payment_reference ? `<p style="margin:0;"><strong>Transfer Reference / Note:</strong> ${escapeHtml(order.payment_reference)}</p>` : ""}
    </div>
    ${order.payment_proof_url ? `<p style="margin:0 0 14px;"><a href="${escapeHtml(order.payment_proof_url)}" style="display:inline-block;padding:11px 22px;border-radius:999px;background-color:#0284C7;color:#ffffff;font-weight:700;text-decoration:none;">View Uploaded Receipt</a></p>` : ""}
    <p style="margin:0;font-size:12px;color:#64748b;">Sign in to your ${escapeHtml(storeName)} Admin Orders page to verify and update the order status.</p>
  `;

  return sendBrevoEmail({
    to: { email: adminEmail, name: `${storeName} Admin` },
    subject: `Payment Receipt Uploaded — ${order.order_number} (${formatNairaEmail(order.total)})`,
    htmlContent: wrapEmailLayout({
      title: `Receipt Uploaded for ${order.order_number}`,
      badge: "Transfer Verification",
      bodyHtml,
      settings,
    }),
    settings,
  });
}

const STATUS_EMAIL_COPY = {
  payment_confirmed: {
    badge: "Payment Confirmed",
    subjectPrefix: "Payment Confirmed",
    headline: "Your payment has been confirmed!",
    message:
      "Great news! We have verified your payment and your order is now queued for packing.",
  },
  processing: {
    badge: "Order Processing",
    subjectPrefix: "We're Preparing Your Order",
    headline: "Your order is being packed",
    message:
      "Our team is carefully preparing and packaging your items for dispatch.",
  },
  shipped: {
    badge: "On The Way",
    subjectPrefix: "Your Order Is On The Way!",
    headline: "Your order has been dispatched!",
    message:
      "Your package is heading to your delivery address. Please keep your phone reachable for the dispatch rider.",
  },
  delivered: {
    badge: "Delivered",
    subjectPrefix: "Order Delivered",
    headline: "Your order has been delivered!",
    message:
      "Your ArikeCollections order has been marked as delivered. We hope you love your items!",
  },
  cancelled: {
    badge: "Order Cancelled",
    subjectPrefix: "Order Cancelled",
    headline: "Your order has been cancelled",
    message:
      "Your order status has been updated to Cancelled. If you believe this was a mistake or need assistance, reply to this email or message us on WhatsApp.",
  },
};

export async function sendOrderStatusEmail(order, status, settings) {
  if (!order?.customer_email) {
    return { sent: false, skipped: true, reason: "no_customer_email" };
  }

  const copy = STATUS_EMAIL_COPY[status];
  if (!copy) {
    return { sent: false, skipped: true, reason: "no_template_for_status" };
  }

  const storeName = settings?.store_name || "ArikeCollections";
  const adminEmail = getAdminRecipient(settings);
  const itemsHtml = buildItemsTableHtml(order);

  const bodyHtml = `
    <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(order.customer_name)}</strong>,</p>
    <p style="margin:0 0 16px;">${escapeHtml(copy.message)}</p>
    <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:14px 16px;margin-bottom:14px;">
      <p style="margin:0 0 6px;"><strong>Order Number:</strong> ${escapeHtml(order.order_number)}</p>
      <p style="margin:0 0 6px;"><strong>Delivery:</strong> ${order.delivery_method === "pickup" ? "Store Pickup" : `${escapeHtml(order.delivery_address)}, ${escapeHtml(order.delivery_state)}`}</p>
      <p style="margin:0;"><strong>Order Total:</strong> ${formatNairaEmail(order.total)}</p>
    </div>
    ${itemsHtml}
  `;

  return sendBrevoEmail({
    to: { email: order.customer_email, name: order.customer_name },
    replyTo: { email: adminEmail, name: storeName },
    subject: `${copy.subjectPrefix} — Order ${order.order_number} (${storeName})`,
    htmlContent: wrapEmailLayout({
      title: copy.headline,
      badge: `${copy.badge} • ${order.order_number}`,
      bodyHtml,
      settings,
    }),
    settings,
  });
}

export async function sendSupportMessageEmails(ticket, settings) {
  const storeName = settings?.store_name || "ArikeCollections";
  const adminEmail = getAdminRecipient(settings);

  const adminBody = `
    <p style="margin:0 0 12px;">A customer submitted a support message on <strong>${escapeHtml(storeName)}</strong>.</p>
    <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:14px 16px;margin-bottom:16px;">
      <p style="margin:0 0 6px;"><strong>Ticket ID:</strong> ${escapeHtml(ticket.ticketId)}</p>
      <p style="margin:0 0 6px;"><strong>Topic:</strong> ${escapeHtml(ticket.topic)}</p>
      <p style="margin:0 0 6px;"><strong>Customer Name:</strong> ${escapeHtml(ticket.name)}</p>
      <p style="margin:0 0 6px;"><strong>Customer Email:</strong> ${escapeHtml(ticket.email)}</p>
      ${ticket.phone ? `<p style="margin:0 0 6px;"><strong>Phone / WhatsApp:</strong> ${escapeHtml(ticket.phone)}</p>` : ""}
      ${ticket.orderNumber ? `<p style="margin:0;"><strong>Order Number:</strong> ${escapeHtml(ticket.orderNumber)}</p>` : ""}
    </div>
    <p style="margin:0 0 6px;font-weight:700;color:#0f172a;">Subject: ${escapeHtml(ticket.subject)}</p>
    <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:14px 16px;white-space:pre-line;color:#1e293b;">${escapeHtml(ticket.message)}</div>
  `;

  const customerBody = `
    <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(ticket.name)}</strong>,</p>
    <p style="margin:0 0 14px;">We have received your message and our support team will reply promptly.</p>
    <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:14px 16px;margin-bottom:14px;">
      <p style="margin:0 0 6px;"><strong>Ticket ID:</strong> ${escapeHtml(ticket.ticketId)}</p>
      <p style="margin:0 0 6px;"><strong>Topic:</strong> ${escapeHtml(ticket.topic)}</p>
      ${ticket.orderNumber ? `<p style="margin:0 0 6px;"><strong>Order Number:</strong> ${escapeHtml(ticket.orderNumber)}</p>` : ""}
      <p style="margin:0;"><strong>Subject:</strong> ${escapeHtml(ticket.subject)}</p>
    </div>
    <p style="margin:0;">For urgent order updates, chat with us directly on WhatsApp at <strong>${escapeHtml(settings?.whatsapp_number || "+2349015151503")}</strong>.</p>
  `;

  const [adminResult, customerResult] = await Promise.all([
    sendBrevoEmail({
      to: { email: adminEmail, name: `${storeName} Support` },
      replyTo: { email: ticket.email, name: ticket.name },
      subject: `[${ticket.ticketId}] ${ticket.topic}: ${ticket.subject}`,
      htmlContent: wrapEmailLayout({
        title: `Customer Support: ${ticket.topic}`,
        badge: `Ticket ${ticket.ticketId}`,
        bodyHtml: adminBody,
        settings,
      }),
      settings,
    }),
    sendBrevoEmail({
      to: { email: ticket.email, name: ticket.name },
      replyTo: { email: adminEmail, name: storeName },
      subject: `We received your message [${ticket.ticketId}] — ${storeName}`,
      htmlContent: wrapEmailLayout({
        title: "We've received your message",
        badge: `Support Ticket ${ticket.ticketId}`,
        bodyHtml: customerBody,
        settings,
      }),
      settings,
    }),
  ]);

  return { admin: adminResult, customer: customerResult };
}

export async function sendAdminPasswordResetEmail({ email, resetUrl, settings }) {
  const storeName = settings?.store_name || "ArikeCollections";

  const bodyHtml = `
    <p style="margin:0 0 12px;">Hello,</p>
    <p style="margin:0 0 16px;">We received a request to reset the password for your <strong>${escapeHtml(storeName)} Admin Portal</strong> account (<strong>${escapeHtml(email)}</strong>).</p>
    <div style="text-align:center;margin:22px 0;">
      <a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:13px 28px;border-radius:999px;background-color:#0284C7;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">
        Reset Admin Password
      </a>
    </div>
    <p style="margin:0 0 10px;font-size:12px;color:#64748b;">If the button doesn&apos;t work, copy and paste this link into your browser:</p>
    <p style="margin:0 0 16px;font-size:12px;word-break:break-all;color:#0284C7;">${escapeHtml(resetUrl)}</p>
    <p style="margin:0;font-size:12px;color:#64748b;">If you did not request a password reset, you can safely ignore this email.</p>
  `;

  return sendBrevoEmail({
    to: { email },
    subject: `Reset Your ${storeName} Admin Password`,
    htmlContent: wrapEmailLayout({
      title: "Admin Password Reset",
      badge: "Account Security",
      bodyHtml,
      settings,
    }),
    settings,
  });
}

export async function sendAdminEmailChangeEmail({
  currentEmail,
  newEmail,
  confirmUrl,
  settings,
}) {
  const storeName = settings?.store_name || "ArikeCollections";

  const confirmBody = `
    <p style="margin:0 0 12px;">Hello,</p>
    <p style="margin:0 0 16px;">A request was made to change your <strong>${escapeHtml(storeName)} Admin Portal</strong> login email to <strong>${escapeHtml(newEmail)}</strong>.</p>
    <div style="text-align:center;margin:22px 0;">
      <a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:13px 28px;border-radius:999px;background-color:#0284C7;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">
        Confirm New Admin Email
      </a>
    </div>
    <p style="margin:0 0 10px;font-size:12px;color:#64748b;">If the button doesn&apos;t work, copy and paste this link into your browser:</p>
    <p style="margin:0 0 16px;font-size:12px;word-break:break-all;color:#0284C7;">${escapeHtml(confirmUrl)}</p>
  `;

  const confirmPromise = sendBrevoEmail({
    to: { email: newEmail },
    subject: `Confirm Your New ${storeName} Admin Email`,
    htmlContent: wrapEmailLayout({
      title: "Confirm Admin Email Change",
      badge: "Account Security",
      bodyHtml: confirmBody,
      settings,
    }),
    settings,
  });

  const noticePromise = currentEmail
    ? sendBrevoEmail({
        to: { email: currentEmail },
        subject: `Security Notice: Admin Email Change Requested (${storeName})`,
        htmlContent: wrapEmailLayout({
          title: "Email Change Requested",
          badge: "Security Alert",
          bodyHtml: `<p style="margin:0 0 12px;">A request was made to switch your <strong>${escapeHtml(storeName)}</strong> admin login email from <strong>${escapeHtml(currentEmail)}</strong> to <strong>${escapeHtml(newEmail)}</strong>.</p><p style="margin:0;">If this was not you, sign in immediately and update your password.</p>`,
          settings,
        }),
        settings,
      })
    : Promise.resolve({ sent: false, skipped: true });

  const [confirmResult, noticeResult] = await Promise.all([
    confirmPromise,
    noticePromise,
  ]);
  return { confirm: confirmResult, notice: noticeResult };
}
