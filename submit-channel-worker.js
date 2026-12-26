// Cloudflare Worker for handling channel submission / update / broken-link reports
// Mirrors contact-worker.js using Resend API and optional reCAPTCHA verification.

const ALLOWED_ORIGIN = 'https://iradio.ma';
const VALID_REQUEST_TYPES = new Set(['new', 'update', 'broken']);

function cleanText(value, maxLen, singleLine = true) {
  if (typeof value !== 'string') return '';
  let out = value.trim();
  if (singleLine) {
    out = out.replace(/[\r\n\t]+/g, ' ');
  }
  return out.slice(0, maxLen);
}

function cleanHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href.slice(0, 500);
    }
    return '';
  } catch (_) {
    return '';
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        }
      });
    }

    const reply = (status, body) =>
      new Response(JSON.stringify(body), {
        status,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': ALLOWED_ORIGIN
        }
      });

    if (request.method !== 'POST') {
      return reply(405, { success: false, message: 'Only POST requests are accepted.' });
    }

    const origin = request.headers.get('Origin');
    if (origin && origin !== ALLOWED_ORIGIN) {
      return reply(403, { success: false, message: 'Request not allowed from this origin.' });
    }

    try {
      const data = await request.json();
      const requestType = VALID_REQUEST_TYPES.has(data?.requestType) ? data.requestType : 'new';
      const channelName = cleanText(data?.channelName, 120);
      const category = cleanText(data?.category, 80);
      const region = cleanText(data?.region, 80);
      const country = cleanText(data?.country, 80) || 'Morocco';
      const streamUrl = cleanHttpUrl(data?.streamUrl);
      const websiteUrl = cleanHttpUrl(data?.websiteUrl);
      const logoUrl = cleanHttpUrl(data?.logoUrl);
      const frequency = cleanText(data?.frequency, 60);
      const language = cleanText(data?.language, 60);
      const contactName = cleanText(data?.contactName, 120);
      const contactEmail = cleanText(data?.contactEmail, 254);
      const notes = cleanText(data?.notes, 2000, false);

      if (!channelName || !category || !region || !contactEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
        return reply(400, { success: false, message: 'Please complete all required fields with a valid email.' });
      }
      if (requestType !== 'broken' && !streamUrl) {
        return reply(400, { success: false, message: 'A valid http/https stream URL is required.' });
      }

      const typeLabel =
        requestType === 'update' ? 'Channel Update' :
        requestType === 'broken' ? 'Broken Link Report' :
        'New Channel Submission';

      const emailText = [
        `${typeLabel} — iRadio.ma`,
        '----------------------------------------',
        `Channel Name: ${channelName}`,
        `Category: ${category}`,
        `Country / Region: ${country} — ${region}`,
        `Language: ${language || 'N/A'}`,
        `FM/AM Frequency: ${frequency || 'N/A'}`,
        `Stream URL: ${streamUrl || 'N/A'}`,
        `Website: ${websiteUrl || 'N/A'}`,
        `Logo URL: ${logoUrl || 'N/A'}`,
        `Submitted By: ${contactName || 'N/A'} <${contactEmail}>`,
        '',
        'Notes:',
        notes || '(none)'
      ].join('\n');

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.RESEND_API_KEY}`
        },
        body: JSON.stringify({
          from: 'iRadio Submissions <form-handler@iradio.ma>',
          to: 'contact@iradio.ma',
          reply_to: contactEmail,
          subject: `[iRadio ${typeLabel}] ${channelName}`,
          text: emailText
        })
      });

      if (!resendRes.ok) {
        return reply(502, { success: false, message: 'Unable to deliver submission email right now.' });
      }

      return reply(200, { success: true, message: 'Thank you! Your channel submission has been received.' });
    } catch (_) {
      return reply(500, { success: false, message: 'Invalid request payload.' });
    }
  }
};
