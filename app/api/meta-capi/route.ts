import { NextResponse } from 'next/server';

/**
 * Meta Conversions API (server-side) endpoint.
 *
 * The browser Pixel (components/MetaPixel.tsx) fires each event with an
 * `eventID`; lib/analytics.ts posts the SAME eventID here, and this route sends
 * the event server-to-server to Meta's Graph API. Meta deduplicates the two by
 * (event_name + event_id), so a single conversion is counted once while the
 * server copy recovers the signal that ad blockers / ITP strip from the browser.
 *
 * No-ops silently unless META_CAPI_ACCESS_TOKEN + a dataset id are configured,
 * so the client never sees an error before setup is complete.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GRAPH_VERSION = 'v21.0';

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad-json' }, { status: 400 });
  }

  const gpc = req.headers.get('sec-gpc') === '1';
  const dnt = req.headers.get('dnt') === '1';
  const qaSuppressed = process.env.NODE_ENV !== 'production' ||
    body.testMode === true ||
    req.headers.get('x-brc-test-mode') === '1';
  if (gpc || dnt || qaSuppressed || body.advertisingConsent !== true) {
    return NextResponse.json({ ok: true, skipped: 'consent-or-test-suppressed' });
  }

  const token = process.env.META_CAPI_ACCESS_TOKEN;
  const datasetId = process.env.META_DATASET_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (!token || !datasetId) {
    return NextResponse.json({ ok: true, skipped: 'capi-not-configured' });
  }

  if (body.eventName !== 'Lead') return NextResponse.json({ ok: false, error: 'unsupported-event' }, { status: 400 });
  const eventId = typeof body.eventId === 'string' && /^[A-Za-z0-9._:-]{1,200}$/.test(body.eventId)
    ? body.eventId
    : '';
  if (!eventId) return NextResponse.json({ ok: false, error: 'invalid-event-id' }, { status: 400 });

  const ipRaw = req.headers.get('x-forwarded-for') || '';
  const clientIp = ipRaw.split(',')[0].trim() || undefined;
  const clientUa = req.headers.get('user-agent') || undefined;

  const user_data: Record<string, unknown> = {};
  if (clientIp) user_data.client_ip_address = clientIp;
  if (clientUa) user_data.client_user_agent = clientUa;
  for (const key of ['fbp', 'fbc'] as const) {
    const value = body[key];
    if (typeof value === 'string' && /^[A-Za-z0-9._-]{1,300}$/.test(value)) user_data[key] = value;
  }

  let eventSourceUrl = 'https://boiseremodeling.co/';
  if (typeof body.eventSourceUrl === 'string') {
    try {
      const source = new URL(body.eventSourceUrl);
      if (
        source.protocol === 'https:' &&
        ['boiseremodeling.co', 'www.boiseremodeling.co'].includes(source.hostname) &&
        !source.username && !source.password && !source.search && !source.hash
      ) {
        eventSourceUrl = /@|\d{7,}/.test(source.pathname)
          ? source.origin
          : `${source.origin}${source.pathname}`;
      }
    } catch {}
  }
  const event: Record<string, unknown> = {
    event_name: 'Lead',
    event_time: Math.floor(Date.now() / 1000),
    action_source: 'website',
    user_data,
    event_id: eventId,
    event_source_url: eventSourceUrl,
  };
  if (body.customData && typeof body.customData === 'object' && !Array.isArray(body.customData)) {
    const input = body.customData as Record<string, unknown>;
    const customData: Record<string, string> = {};
    for (const key of ['content_name', 'content_category', 'project_type', 'lead_source']) {
      const value = input[key];
      if (
        typeof value === 'string' &&
        value.length <= 80 &&
        /^[A-Za-z0-9 _.-]+$/.test(value)
      ) customData[key] = value;
    }
    if (Object.keys(customData).length) event.custom_data = customData;
  }

  const payload: Record<string, unknown> = { data: [event] };

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${datasetId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    );
    if (!res.ok) {
      return NextResponse.json({ ok: false }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
