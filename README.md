# JETFarm 신청 페이지

무료 렌더 테스트 신청을 받는 한 장짜리 페이지예요. JETFarm은 후보 이름이에요(이전 임시 이름 SeatFarm). 주소와 저장소 이름은 아직 seatfarm 그대로예요.

공개 주소: https://seatfarm.vercel.app

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 페이지 전체(화면, 글, 동작). 빌드 과정 없음 |
| `icing.jpg`, `donut.jpg` | 배경과 도넛 그림 |
| `api/apply.js` | 신청을 검사하고 Vercel Blob 비공개 저장소(`seatfarm-applications`)에 1건당 JSON 1개로 저장 |
| `tools/applications.mjs` | 저장된 신청 집계, CSV로 내보내기 |
| `tools/delete-one.mjs` | 신청 1건 완전 삭제 |
| `vercel.json` | 서버 지역(서울)과 보안 헤더 |
| `robots.txt`, `sitemap.xml`, `llms.txt` | 검색엔진·AI 검색용 안내. 주소가 바뀌면 같이 고쳐요 |
| `og-image.png`, `icon-192.png`, `apple-touch-icon.png` | 링크 미리보기, 검색 결과·홈 화면 아이콘 |

## 내 컴퓨터에서 보기

```
python -m http.server 4173
```

http://localhost:4173 을 열면 돼요. 이 방식에서는 `api/apply.js`가 안 돌아서 신청 보내기는 실패로 나와요. 정상이에요.

## 고칠 때

- **글은 두 군데를 같이 고쳐요.** 한국어는 HTML의 `data-t="키"` 안에, 영어는 같은 키로 `const EN`에 있어요. 상황에 따라 바뀌는 문구(계산기, 오류)는 스크립트 안의 `time()`과 `const M`에 있어요.
- **신청 항목을 바꾸면** `index.html`의 폼과 `api/apply.js`의 `entry`를 같이 고쳐요. 한쪽만 고치면 저장이 안 돼요.
- **모으는 정보가 바뀌면** 동의 문구(`i6`)도 고쳐요.
- **비밀키, 신청자 정보, 내부 메모는 올리지 않아요.** 이 저장소는 누구나 볼 수 있어요.

## 공개 사이트에 반영하기

`main`에 올리면 공개 사이트에 자동으로 반영돼요. 크게 고칠 때는 브랜치를 따로 만들어 확인한 뒤 `main`에 합쳐요.

잘못 올렸을 때는 `git revert`로 되돌려서 다시 올리면 돼요.

## 신청 보기

Vercel 권한이 필요해요.

```
npm install
npx vercel env run -e production -- node tools/applications.mjs
npx vercel env run -e production -- node tools/applications.mjs 신청.csv
```

내보낸 CSV에는 신청자 이메일이 들어 있어요. `.gitignore`에 넣어 뒀으니 GitHub에 올리지 마세요.
