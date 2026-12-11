/**
 * aiget.io — Cloudflare Worker (Workers Free, Static Assets)
 *
 * 왜 Worker를 두는가:
 *   국문은 루트(`/`), 영문은 `/en/`으로 나누되 원본 HTML은 각각 하나만 유지한다.
 *   `scripts/build_site.py`가 `dist/kr/index.html`·`dist/en/index.html`을 만들고,
 *   이 Worker가 `/kr`·`/en`을 그 파일로 연결한다. 정적 자산은 `env.ASSETS`가 서빙한다.
 *
 * 경로:
 *   /                → dist/index.html        (국문 메인)
 *   /kr, /kr/        → dist/kr/index.html     (국문 메인, canonical /kr/)
 *   /en, /en/        → dist/en/index.html     (영문 제품 페이지, canonical /en/)
 *   /products/       → dist/products/index.html (기존 링크 유지, canonical /en/)
 *   /leadmagnet/     → dist/leadmagnet/…       (B2B 리드마그넷 HTML + PDF)
 *   /audio           → dist/audio/index.html  (3트랙 오디오 샘플·견적 계산기, canonical /audio)
 *   /audio/, /audio/index.html → 301 → /audio (canonical 하나로 모은다)
 *   POST /api/consult→ B2B 무료 진단 신청 접수 (Turnstile 검증 → D1 저장 → 메일 알림)
 *   그 밖의 경로      → 정적 자산 그대로
 *
 * /api/consult 처리 순서 (2026-12-12):
 *   1) JSON 본문·필수값·길이 검사
 *   2) Turnstile siteverify (비밀키는 Worker secret TURNSTILE_SECRET_KEY)
 *   3) D1 `aiget-leads`의 leads 테이블에 저장 — 메일이 실패해도 신청은 남는다
 *   4) Workers `send_email`로 aiget0924@gmail.com(Email Routing 검증 수신 주소)에 알림
 *      · Workers Free는 검증된 수신 주소로만 발송 가능(공식 문서)
 *      · 방문자 메일은 replyTo로 넣어 바로 답장할 수 있게 한다
 */

const LANG_ENTRY = {
  '/kr': '/kr/',
  '/kr/': '/kr/',
  '/en': '/en/',
  '/en/': '/en/',
  '/audio': '/audio/',
};

const TURNSTILE_VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** 알림 수신 주소 — Email Routing에서 검증된 destination(계정 단위) */
const NOTIFY_TO = 'aiget0924@gmail.com';
const NOTIFY_FROM = { email: 'noreply@aiget.io', name: 'aiget.io 진단신청' };

const LIMITS = { name: 80, email: 120, phone: 40, company: 120, task: 2000, src: 40 };
const BODY_MAX = 16 * 1024;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // www.aiget.io는 대표 주소로 보낸다(중복 색인 방지).
    if (url.hostname === 'www.aiget.io') {
      const apex = new URL(url);
      apex.hostname = 'aiget.io';
      return Response.redirect(apex.toString(), 301);
    }

    // /en/index.html 처럼 파일명으로 직접 들어온 경우도 정식 경로로 모은다.
    if (url.pathname === '/kr/index.html' || url.pathname === '/en/index.html') {
      const dir = url.pathname.replace(/index\.html$/, '');
      const clean = new URL(url);
      clean.pathname = dir;
      return Response.redirect(clean.toString(), 301);
    }

    // 오디오 페이지는 canonical이 /audio (별이 slug 매핑·OG 전부 슬래시 없음 기준)
    if (url.pathname === '/audio/' || url.pathname === '/audio/index.html') {
      const clean = new URL(url);
      clean.pathname = '/audio';
      return Response.redirect(clean.toString(), 301);
    }

    if (url.pathname === '/api/consult') {
      if (request.method !== 'POST') {
        return json({ ok: false, error: 'method_not_allowed' }, 405, { allow: 'POST' });
      }
      return handleConsult(request, env, ctx);
    }

    const entry = LANG_ENTRY[url.pathname];
    if (entry) {
      const asset = new URL(url);
      asset.pathname = entry;
      return env.ASSETS.fetch(new Request(asset.toString(), request));
    }

    return env.ASSETS.fetch(request);
  },
};

/* ------------------------------------------------------------------ */
/* B2B 무료 진단 신청                                                   */
/* ------------------------------------------------------------------ */

async function handleConsult(request, env, ctx) {
  const ctype = request.headers.get('content-type') || '';
  if (!ctype.includes('application/json')) {
    return json({ ok: false, error: 'unsupported_media_type' }, 415);
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > BODY_MAX) return json({ ok: false, error: 'too_large' }, 413);
    body = JSON.parse(raw);
  } catch (e) {
    return json({ ok: false, error: 'bad_json' }, 400);
  }

  // 허니팟: 사람에게는 보이지 않는 필드. 채워지면 봇으로 보고 조용히 성공 응답.
  if (str(body.hp_website, 20)) return json({ ok: true, spam: true });

  const name = str(body.name, LIMITS.name);
  const email = str(body.email, LIMITS.email);
  const phone = str(body.phone, LIMITS.phone);
  const company = str(body.company, LIMITS.company);
  const task = str(body.task, LIMITS.task);
  const src = str(body.src, LIMITS.src);
  const consent = body.consent === true || body.consent === 'on' || body.consent === 'true';

  const missing = [];
  if (!name) missing.push('name');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) missing.push('email');
  if (!task || task.length < 10) missing.push('task');
  if (!consent) missing.push('consent');
  if (missing.length) return json({ ok: false, error: 'invalid_fields', fields: missing }, 400);

  // Turnstile 서버측 검증
  const token = str(body['cf-turnstile-response'] || body.turnstileToken, 2048);
  if (!env.TURNSTILE_SECRET_KEY) {
    console.error('TURNSTILE_SECRET_KEY missing');
    return json({ ok: false, error: 'server_not_configured' }, 500);
  }
  if (!token) return json({ ok: false, error: 'turnstile_missing' }, 400);

  const ip = request.headers.get('cf-connecting-ip') || '';
  const tsOk = await verifyTurnstile(env, token, ip);
  if (!tsOk) return json({ ok: false, error: 'turnstile_failed' }, 400);

  const cf = request.cf || {};
  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  // 1) 먼저 저장한다: 메일이 실패해도 신청은 남아야 한다.
  let stored = false;
  if (env.LEADS) {
    try {
      await env.LEADS.prepare(
        `INSERT INTO leads (id, ts, name, email, phone, company, task, src, ctry, ua)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          id,
          now,
          name,
          email,
          phone || '',
          company || '',
          task,
          src || '',
          cf.country || '',
          (request.headers.get('user-agent') || '').slice(0, 120)
        )
        .run();
      stored = true;
    } catch (e) {
      console.error('lead insert failed', e && e.message);
    }
  }

  // 2) 메일 알림(실패해도 접수는 유효 — 로그만 남기고 응답은 성공)
  let mailed = false;
  if (env.EMAIL) {
    try {
      await env.EMAIL.send(buildMessage({ id, now, name, email, phone, company, task, src, country: cf.country }));
      mailed = true;
    } catch (e) {
      console.error('lead mail failed', e && e.code, e && e.message);
    }
  }

  if (!stored && !mailed) {
    return json({ ok: false, error: 'delivery_failed' }, 502);
  }

  // 관리용 D1 기록(선택) — 실패해도 응답에 영향 없음
  if (stored) {
    ctx.waitUntil(
      env.LEADS.prepare('UPDATE leads SET mailed = ? WHERE id = ?')
        .bind(mailed ? 1 : 0, id)
        .run()
        .catch(() => {})
    );
  }

  return json({ ok: true, id });
}

function buildMessage({ id, now, name, email, phone, company, task, src, country }) {
  const lines = [
    `새 무료 진단 신청이 들어왔습니다. (aiget.io/kr)`,
    ``,
    `접수 시각 : ${now}`,
    `이름     : ${name}`,
    `회사     : ${company || '-'}`,
    `이메일   : ${email}`,
    `연락처   : ${phone || '-'}`,
    `유입 태그 : ${src || '-'} ${country ? `(${country})` : ''}`,
    `접수 ID  : ${id}`,
    ``,
    `업무 내용`,
    `--------------------------------`,
    task,
    `--------------------------------`,
    ``,
    `※ 이 메일에 답장하면 신청자에게 바로 전달됩니다.`,
  ];
  const text = lines.join('\n');
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const html = `<!doctype html><meta charset="utf-8">
<div style="font-family:-apple-system,'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;font-size:15px;line-height:1.7;color:#14161A">
<h2 style="font-size:17px;margin:0 0 12px">새 무료 진단 신청 (aiget.io/kr)</h2>
<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px">
<tr><td style="padding:2px 12px 2px 0;color:#6B7280">이름</td><td><b>${esc(name)}</b></td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#6B7280">회사</td><td>${esc(company || '-')}</td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#6B7280">이메일</td><td>${esc(email)}</td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#6B7280">연락처</td><td>${esc(phone || '-')}</td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#6B7280">접수</td><td>${esc(now)} · ${esc(src || '-')} ${esc(country || '')}</td></tr>
</table>
<h3 style="font-size:15px;margin:18px 0 6px">업무 내용</h3>
<pre style="white-space:pre-wrap;font-family:inherit;background:#FAF9F6;border:1px solid #E3DFD6;border-radius:10px;padding:12px;margin:0">${esc(task)}</pre>
<p style="color:#6B7280;font-size:13px;margin-top:16px">답장하면 신청자(${esc(email)})에게 바로 전달됩니다. 접수 ID ${esc(id)}</p>
</div>`;

  return {
    to: NOTIFY_TO,
    from: NOTIFY_FROM,
    replyTo: email,
    subject: `[aiget.io 진단신청] ${name}${company ? ` · ${company}` : ''} — ${oneLine(task, 40)}`,
    text,
    html,
  };
}

async function verifyTurnstile(env, token, ip) {
  try {
    const form = new FormData();
    form.append('secret', env.TURNSTILE_SECRET_KEY);
    form.append('response', token);
    if (ip) form.append('remoteip', ip);
    const res = await fetch(TURNSTILE_VERIFY, { method: 'POST', body: form });
    const data = await res.json();
    if (!data.success) console.error('turnstile rejected', JSON.stringify(data['error-codes'] || []));
    return data.success === true;
  } catch (e) {
    console.error('turnstile verify failed', e && e.message);
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function str(v, max) {
  if (v === null || v === undefined) return '';
  return String(v).trim().replace(/\s+/g, ' ').slice(0, max);
}

function oneLine(s, max) {
  return String(s).replace(/\s+/g, ' ').slice(0, max);
}

function json(obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extra,
    },
  });
}
