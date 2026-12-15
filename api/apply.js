// 신청서를 받아 Vercel 비공개 저장소에 신청 1건당 JSON 파일 1개로 저장한다.
import { put } from '@vercel/blob';

const DUE = ['no rush', 'week', 'day', 'hours'];
const OUTPUT = ['png', 'exr', 'passes', 'unsure'];
const recent = new Map(); // 같은 곳에서 연달아 보내는 것을 막는 간단한 제한 (서버가 새로 뜨면 초기화)

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const optionalNumber = (value, max) => {
  if (value == null || value === '') return null;
  if (typeof value !== 'number' && typeof value !== 'string') return NaN;
  const n = Number(value);
  return n > 0 && n <= max ? n : NaN;
};

function tooMany(ip) {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const times = (recent.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  times.push(now);
  recent.set(ip, times);
  return times.length > 8;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const origin = req.headers.origin;
  if (origin) {
    let host = '';
    try {
      host = new URL(origin).host;
    } catch {}
    if (host !== req.headers.host) return res.status(403).json({ ok: false });
  }

  let b;
  try {
    b = req.body; // JSON이 아니면 여기서 오류가 난다
  } catch {}
  if (!b || typeof b !== 'object') return res.status(400).json({ ok: false });

  const email = text(b.email, 200);
  const program = text(b.program, 80);
  const renderer = text(b.renderer, 80);
  const sizeGB = optionalNumber(b.sizeGB, 100);
  if (Number.isNaN(sizeGB)) return res.status(400).json({ ok: false });
  const frames = optionalNumber(b.frames, 1e6);
  const minutes = optionalNumber(b.minutes, 1e4);
  if ((frames !== null && !Number.isInteger(frames)) || Number.isNaN(minutes)) {
    return res.status(400).json({ ok: false });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !program || !renderer || b.agree !== true) {
    return res.status(400).json({ ok: false });
  }
  if (tooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0])) {
    return res.status(429).json({ ok: false });
  }

  const at = new Date().toISOString();
  const entry = {
    at,
    email,
    program,
    program_other: program === 'other' ? text(b.program_other, 80) : '',
    renderer,
    renderer_other: renderer === 'other' ? text(b.renderer_other, 80) : '',
    kind: program === 'Blender' && renderer === 'Cycles' ? 'test' : 'waitlist',
    sizeGB,
    assets: ['none', 'linked', 'unsure'].includes(b.assets) ? b.assets : '',
    frames,
    minutes,
    due: DUE.includes(b.due) ? b.due : '',
    output: OUTPUT.includes(b.output) ? b.output : '',
    memo: text(b.memo, 2000),
    lang: b.lang === 'en' ? 'en' : 'ko',
    agreed: true,
  };

  try {
    await put(`applications/${at.replace(/[:.]/g, '-')}.json`, JSON.stringify(entry, null, 2), {
      access: 'private',
      addRandomSuffix: true,
      contentType: 'application/json',
    });
  } catch (e) {
    console.error('save failed:', e?.name, e?.message); // 신청 내용은 로그에 남기지 않는다
    return res.status(500).json({ ok: false });
  }
  return res.status(200).json({ ok: true });
}
