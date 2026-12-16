import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string({ error: "이메일을 입력해 주세요." })
    .trim()
    .min(1, { error: "이메일을 입력해 주세요.", abort: true })
    .pipe(z.email({ error: "이메일 형식이 올바르지 않습니다." })),
  password: z
    .string({ error: "비밀번호를 입력해 주세요." })
    .min(1, { error: "비밀번호를 입력해 주세요." }),
});

export const MILITARY_STATUSES = [
  "군필",
  "미필",
  "복무중",
  "면제",
  "해당없음",
] as const;

export const PROGRESS_OPTIONS = [
  "사업안내및가입",
  "취업상담",
  "취업알선",
  "이력서첨삭",
  "역량강화교육진행",
  "면접코칭",
  "면접동행",
] as const;

// PostgreSQL 문자열에 저장할 수 없는 문자
const hasNoNul = (value: string) => !value.includes("\0");
const nulError = { error: "사용할 수 없는 문자가 포함되어 있습니다." };

const COUNSELED_AT_MIN = Date.parse("2000-01-01T00:00:00+09:00");
const YEAR_MS = 366 * 24 * 60 * 60 * 1000;

const requiredText = (message: string, label: string, max: number) =>
  z
    .string({ error: message })
    .trim()
    .min(1, { error: message })
    .max(max, { error: `${label}은(는) ${max}자 이하로 입력해 주세요.` })
    .refine(hasNoNul, nulError);

// 선택 항목: 빈 문자열은 null로 저장한다.
const optionalText = (label: string, max: number) =>
  z
    .string({ error: `${label}은(는) 문자로 입력해 주세요.` })
    .trim()
    .max(max, { error: `${label}은(는) ${max}자 이하로 입력해 주세요.` })
    .refine(hasNoNul, nulError)
    .transform((value) => value || null)
    .nullish();

export const counselingSchema = z.object({
  counseled_at: z
    .string({ error: "상담일시를 입력해 주세요." })
    .min(1, { error: "상담일시를 입력해 주세요.", abort: true })
    .pipe(
      z.iso.datetime({
        offset: true,
        local: true,
        error: "상담일시 형식이 올바르지 않습니다.",
      }),
    )
    // 시간대가 없는 값(datetime-local 입력)은 한국 시간으로 본다.
    .transform((value) =>
      new Date(
        /(Z|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}+09:00`,
      ).toISOString(),
    )
    .refine(
      (value) => {
        const time = Date.parse(value);
        return time >= COUNSELED_AT_MIN && time <= Date.now() + YEAR_MS;
      },
      { error: "상담일시는 2000년부터 1년 뒤까지만 입력할 수 있습니다." },
    ),
  graduate_name: requiredText("이름을 입력해 주세요.", "이름", 50),
  school: requiredText("졸업학교를 입력해 주세요.", "졸업학교", 100),
  graduation_year: z
    .number({ error: "졸업년도는 숫자로 입력해 주세요." })
    .int({ error: "졸업년도는 정수로 입력해 주세요." })
    .min(1900, { error: "졸업년도는 1900년 이후로 입력해 주세요." })
    .max(2100, { error: "졸업년도는 2100년 이전으로 입력해 주세요." })
    .nullish(),
  major: optionalText("전공", 100),
  military_status: z
    .union([z.enum(MILITARY_STATUSES), z.literal("").transform(() => null)], {
      error: `군필여부는 ${MILITARY_STATUSES.join(", ")} 중에서 선택해 주세요.`,
    })
    .nullish(),
  current_status: optionalText("현재상황", 2000),
  // 여러 개 선택. DB에는 정해진 순서대로 쉼표로 이어 저장한다.
  progress: z
    .array(
      z.enum(PROGRESS_OPTIONS, {
        error: `상담진행사항은 ${PROGRESS_OPTIONS.join(", ")} 중에서 선택해 주세요.`,
      }),
      { error: "상담진행사항은 목록으로 보내 주세요." },
    )
    .transform(
      (values) =>
        PROGRESS_OPTIONS.filter((option) => values.includes(option)).join(
          ", ",
        ) || null,
    )
    .nullish(),
  content: optionalText("상담내용", 10000),
});

// 수정: 보낸 항목만 바꾼다.
export const counselingUpdateSchema = counselingSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    error: "수정할 항목을 입력해 주세요.",
  });

export const counselingIdSchema = z
  .string()
  .regex(/^[1-9]\d{0,17}$/, { error: "상담일지 번호가 올바르지 않습니다." });

export const counselingListSchema = z.object({
  q: z
    .string()
    .trim()
    .max(50, { error: "검색어는 50자 이하로 입력해 주세요." })
    .refine(hasNoNul, nulError)
    // PostgREST가 *를 와일드카드로 바꾸므로 받지 않는다.
    .refine((value) => !value.includes("*"), {
      error: "검색어에 *는 사용할 수 없습니다.",
    }),
  page: z
    .string()
    .regex(/^[1-9]\d{0,5}$/, { error: "페이지 번호가 올바르지 않습니다." })
    .transform(Number),
});

// 통계 기간. 한국 날짜(YYYY-MM-DD)이며 빈 값이면 제한하지 않는다.
const statsDate = (label: string) =>
  z
    .string()
    .refine(
      (value) =>
        value === "" ||
        (z.iso.date().safeParse(value).success &&
          value >= "2000" &&
          value < "2101"),
      {
        error: `${label}은 2000년~2100년 사이의 날짜(예: 2026-03-01)로 입력해 주세요.`,
      },
    )
    .transform((value) => value || null);

export const statsSchema = z
  .object({ from: statsDate("시작일"), to: statsDate("종료일") })
  .refine(({ from, to }) => !from || !to || from <= to, {
    error: "시작일은 종료일보다 늦을 수 없습니다.",
  });
