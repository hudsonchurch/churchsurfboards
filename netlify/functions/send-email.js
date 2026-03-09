exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const { formType, page, fields } = JSON.parse(event.body || '{}');

    if (!fields || typeof fields !== 'object') {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing form fields' }) };
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CHURCHSURF_TO_EMAIL || 'churchhud@gmail.com';
    const fromEmail = process.env.CHURCHSURF_FROM_EMAIL || 'Church Surfboards <onboarding@resend.dev>';

    if (!resendKey) {
      return { statusCode: 500, body: JSON.stringify({ error: 'Missing RESEND_API_KEY env var' }) };
    }

    const textBody = [
      `Form type: ${formType || 'general'}`,
      `Page: ${page || 'unknown'}`,
      '',
      ...Object.entries(fields).map(([k, v]) => `${k}: ${v || '-'}`)
    ].join('\n');

    const subject = `New Church's Surfboards form: ${formType || 'general'}`;

    const resendResp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: fields.Email || fields.email || undefined,
        subject,
        text: textBody
      })
    });

    const resendData = await resendResp.json();

    if (!resendResp.ok) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Resend request failed', details: resendData })
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true, id: resendData.id })
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Unexpected error', details: err.message })
    };
  }
};
