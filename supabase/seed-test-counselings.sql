-- 테스트용 가상 상담 5건. 실제 인물과 관련이 없다.
-- Supabase SQL Editor에서 실행한다. 여러 번 실행해도 중복되지 않는다.
do $$
declare
  -- 계정이 여러 개면 앱에 로그인하는 이메일을 따옴표 안에 적는다.
  target_email text := '';
  target_user uuid;
begin
  if target_email = '' then
    if (select count(*) from auth.users) <> 1 then
      raise exception '계정이 1개가 아닙니다. target_email에 로그인 이메일을 적고 다시 실행하세요.';
    end if;
    select id into target_user from auth.users;
  else
    select id into target_user from auth.users where email = lower(target_email);
    if target_user is null then
      raise exception '해당 이메일의 계정이 없습니다.';
    end if;
  end if;

  insert into public.counselings
    (user_id, counseled_at, graduate_name, school, graduation_year, major,
     military_status, current_status, progress, content)
  select target_user, v.*
  from (values
    ('2026-11-05 10:00+09'::timestamptz, '김도윤A', '청주공업고등학교', 2024, '전기과', '군필',
     '육군 만기 전역 후 구직 중. 전기기능사 보유.',
     '사업안내및가입, 취업상담',
     '전역 후 첫 상담.
전기 설비 유지보수 직무를 희망하며 청주 지역 근무를 선호함.
다음 상담 때 이력서 초안을 가져오기로 함.'),
    ('2026-11-17 14:30+09'::timestamptz, '이서연B', '대성여자상업고등학교', 2026, '회계금융과', '해당없음',
     '사무직 구직 중. 전산회계 1급 보유.',
     '취업상담, 이력서첨삭',
     '중소기업 경리·회계 사무직 희망.
자기소개서의 지원 동기를 구체적으로 보완하도록 안내함.'),
    ('2026-11-26 11:00+09'::timestamptz, '박지호C', '청주하이텍고등학교', 2026, '기계과', '미필',
     '아르바이트를 하며 구직 중. 내년 상반기 입대 예정.',
     '취업알선, 면접코칭',
     '입대 전 근무 가능한 생산직과 병역특례 업체를 함께 알아봄.
모의 면접을 진행하고 답변 태도를 보완함.'),
    ('2026-12-03 15:30+09'::timestamptz, '최하은D', '청주하이텍고등학교', 2025, '전자과', '해당없음',
     '계약직 근무 종료 후 품질관리 직무로 이직 준비 중.',
     '이력서첨삭, 역량강화교육진행, 면접코칭',
     '반도체 품질관리 직무 희망.
직무 교육 참여 후 경력 사항 중심으로 이력서를 수정함.'),
    ('2026-12-11 09:30+09'::timestamptz, '정민재E', '청주공업고등학교', 2023, '건축과', '군필',
     '건설회사 최종 면접 후 결과 대기 중.',
     '취업알선, 면접동행',
     '시공 관리 보조 직무에 지원하여 면접에 동행함.
결과 발표 후 입사 준비 또는 추가 알선을 논의하기로 함.')
  ) as v (counseled_at, graduate_name, school, graduation_year, major,
          military_status, current_status, progress, content)
  where not exists (
    select 1 from public.counselings c
    where c.user_id = target_user
      and c.graduate_name = v.graduate_name
      and c.counseled_at = v.counseled_at
  );
end $$;

-- 확인
select id, counseled_at at time zone 'Asia/Seoul' as "상담일시(한국)", graduate_name, school, progress
from public.counselings
where graduate_name in ('김도윤A', '이서연B', '박지호C', '최하은D', '정민재E')
order by counseled_at desc;

-- 테스트 자료를 지울 때는 아래 두 줄의 주석을 풀어 실행한다.
-- delete from public.counselings
-- where graduate_name in ('김도윤A', '이서연B', '박지호C', '최하은D', '정민재E');
