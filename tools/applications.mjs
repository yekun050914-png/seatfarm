// 저장된 신청을 읽는다. 읽기만 하고 지우거나 바꾸지 않는다.
// 실행 (이 저장소의 맨 위 폴더에서, npm install 뒤):
//   npx vercel env run -e production -- node tools/applications.mjs            → 개수와 프로그램·렌더러별 집계
//   npx vercel env run -e production -- node tools/applications.mjs 신청.csv   → 엑셀에서 열 수 있는 표로 저장
import { writeFileSync } from 'node:fs';
import { list, get } from '@vercel/blob';

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) throw new Error('BLOB_READ_WRITE_TOKEN이 없어요. 위의 실행 방법대로 돌려 주세요.');

const files = [];
let cursor;
do {
  const page = await list({ prefix: 'applications/', cursor, limit: 1000, token });
  files.push(...page.blobs);
  cursor = page.hasMore ? page.cursor : undefined;
} while (cursor);

const rows = [];
for (const f of files) {
  const r = await get(f.pathname, { access: 'private', token });
  rows.push({ ...(await new Response(r.stream).json()), file: f.pathname });
}
rows.sort((a, b) => a.at.localeCompare(b.at));

const name = (r, k) => (r[k] === 'other' ? r[`${k}_other`] || '목록에 없음' : r[k] || '안 고름');
const count = (k) => {
  const c = {};
  rows.forEach((r) => (c[name(r, k)] = (c[name(r, k)] || 0) + 1));
  return Object.entries(c).sort((a, b) => b[1] - a[1]);
};
console.log(`신청 ${rows.length}건`);
console.log('프로그램:', count('program'));
console.log('렌더러:', count('renderer'));
console.log('결과물:', count('output'));

const out = process.argv[2];
if (out) {
  const cols = ['at', 'email', 'program', 'program_other', 'renderer', 'renderer_other', 'frames', 'minutes', 'due', 'output', 'memo', 'lang', 'file', 'kind', 'sizeGB', 'assets'];
  // =, +, -, @ 로 시작하는 값은 엑셀이 수식으로 실행할 수 있어서 앞에 '를 붙인다
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  writeFileSync(out, '﻿' + [cols.map(cell).join(','), ...rows.map((r) => cols.map((k) => cell(r[k])).join(','))].join('\r\n'));
  console.log('저장:', out);
}
