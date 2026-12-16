# 졸업생 상담일지 (counsel-log)

## 목적

청주공업고등학교 졸업생지원관이 졸업생 상담 내용을 기록·조회하는 웹앱.

## 기술 스택

- Next.js (App Router, TypeScript), Tailwind CSS
- Supabase (PostgreSQL, Auth, RLS), @supabase/ssr
- 입력 검증: zod / 배포: Vercel

## 폴더 규칙

- 화면: src/app/(페이지)/page.tsx
- API: src/app/api/counselings/route.ts, src/app/api/counselings/[id]/route.ts
- Supabase 클라이언트: src/lib/supabase/server.ts, client.ts
- 검증 스키마: src/lib/validation.ts

## 반드시 지킬 것

- 화면 컴포넌트에서 DB를 직접 호출하지 말고 반드시 /api 를 거칠 것
- 모든 API는 zod로 입력을 검증하고, 실패 시 400과 한국어 오류 메시지를 반환
- 로그인하지 않은 요청은 401 반환
- service_role / secret 키는 사용 금지. 키는 .env.local 과 Vercel 환경변수에만 둠
- 테스트 데이터에 실명·전화번호 사용 금지 (예: "홍길동A", "테스트졸업생1")
- UI 문구는 모두 한국어, 모바일 화면에서도 깨지지 않게

## 테이블: counselings

id, user_id, counseled_at(상담일시), graduate_name(이름), school(졸업학교),
graduation_year(졸업년도), major(전공), military_status(군필여부),
current_status(현재상황), progress(상담진행사항), content(상담내용)
