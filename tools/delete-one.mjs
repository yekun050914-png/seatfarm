// 신청 1건을 완전히 지운다 (되돌릴 수 없음). 파일 이름과 이메일이 둘 다 맞을 때만 지운다.
// 실행 (이 저장소의 맨 위 폴더에서, npm install 뒤):
//   npx vercel env run -e production -- node tools/delete-one.mjs <파일 이름> <이메일>
import { get, del } from '@vercel/blob';

const token = process.env.BLOB_READ_WRITE_TOKEN;
const [path, email] = process.argv.slice(2);
if (!token || !path?.startsWith('applications/') || !email) throw new Error('파일 이름과 이메일을 둘 다 적어 주세요.');

const r = await get(path, { access: 'private', token });
if (!r) throw new Error('그런 신청이 없어요.');
const entry = await new Response(r.stream).json();
if (entry.email !== email) throw new Error('이메일이 달라서 지우지 않았어요.');
await del(path, { token });
console.log('지움:', path);
