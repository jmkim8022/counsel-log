This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# 졸업생 상담일지

고졸 취업 졸업생의 상담 내용을 기록·관리하는 웹앱

- 배포 URL: https://counsel-log.vercel.app
- 이용 방법: 로그인 화면에서 "과제 제출을 위한 입장" 버튼을 누르면 됩니다. ※ 데이터는 모두 가상 데이터

## 해결하려는 문제 / 사용자

## 주요 기능

## 기술 스택

## 실행 방법

1. git clone ...
2. npm install
3. .env.local 작성
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `DEMO_EMAIL`, `DEMO_PASSWORD`: 입장 버튼이 사용하는 전용 계정. 비밀번호에 `#`이 있으면 작은따옴표로 감싸고, `$`는 `\$`로 적는다.
4. npm run dev

## DB 구조 (counselings 테이블, RLS 정책)

## AI 활용 기록 → docs/AI_LOG.md
