---
name: add-api-route
description: 새 API 라우트를 이 프로젝트 규칙(로그인 확인, zod 검증, 한국어 오류)에 맞게 추가할 때 사용
---

1. src/lib/validation.ts 에 zod 스키마를 추가한다.
2. src/app/api/<이름>/route.ts 를 만들고 server.ts 클라이언트로 사용자를 확인한다(없으면 401).
3. 입력을 safeParse 하고 실패하면 400 + 한국어 메시지를 반환한다.
4. DB 오류는 500 + "잠시 후 다시 시도해주세요"를 반환한다.
5. 완료 후 code-reviewer 서브에이전트로 검토를 요청한다.
