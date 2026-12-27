# 가이드

사람과 AI 에이전트가 같은 규칙을 읽는다. 값은 토큰이 갖고, 가이드는 토큰 이름 · 역할 · 규칙만 다룬다. 가이드에 값을 다시 적지 않는다.

## 구성

| 문서 | 다루는 것 |
|---|---|
| [start.md](start.md) | 가이드를 찾아 적용하고 검수하는 방법 |
| [rules.md](rules.md) | 토큰 사용, 글자, 크기, 반경, 상태, 포커스, 경계 · 그림자, 아이콘 · 이미지 · 움직임, 컴포넌트 선택, 작은 화면 |
| [brand.md](brand.md) | 버튼 위계, 브랜드 토큰, 브랜드 색을 쓰는 범위, 보조색 |
| [foundations.md](foundations.md) | 입력, 단계 생성, 시맨틱 토큰, 밝은 · 어두운 화면, 단위, 글자, 밀도 |
| [compliance.md](compliance.md) | 웹 접근성 · 다크 패턴 규정과 반영 위치, 분기 갱신 절차 |
| [review-checklist.md](review-checklist.md) | 만든 뒤 위에서부터 확인하는 항목 |
| `components/*.md` | 컴포넌트별 크기 · 상태 · 쓰는 법. 어느 문서에 무엇이 있는지는 [llms.txt](llms.txt) |

## 작성 원칙

- 가이드에 없는 색 · 크기 · 상태 · 문구 규칙은 임의로 만들지 않고 결정을 요청한다.
- 확정되지 않은 규칙은 `[확인 필요]`로 표시하고, 확정되면 표시를 지운다.
- 같은 규칙은 한 문서에만 적고 나머지는 그 문서를 가리킨다.
- 용어는 국내 실무에서 쓰는 말로 쓴다. 토큰 · props · 코드는 영문 그대로 두고, 영문 뒤에도 조사를 붙여 쓴다(`Token`이, 「Primary」는). 법령명 · 규정 유형처럼 원문이 정해진 말은 원문대로 쓴다.

## 용어

| 쓰는 말 | 뜻 | 쓰지 않는 말 |
|---|---|---|
| 면 | 배경으로 칠한 영역(`surface` · `bg`) | Surface |
| 글자 · 아이콘 | `fg` 계열 | Foreground |
| 테두리 | `border` 계열. 컨트롤의 경계는 `border-control` | Border |
| 단계 | 색 단계 50~950 | Step, Scale |
| 앵커 단계 | 입력색이 놓인 단계 | Anchor Step |
| 생성기 | `@iduk-ds/theme`이 `theme.css`를 만드는 일 | Generator |
| 시맨틱 토큰 | 용도로 이름 붙인 토큰(`bg-surface`) | Semantic Token |
| 위계 | 버튼의 강조 수준. Primary · Secondary · Tertiary · Ghost | Hierarchy, Emphasis |
| 선택 상태 | 고른 상태. 면은 `selected`, 체크박스 · 라디오는 `brand-primary`, 선택 칸은 `brand-selected` | 고른 상태, 고른 면 |
| 인디케이터 | 탭 아래 선택 표시 | 표시줄 |
| 힌트 | 입력칸이 비었을 때 보이는 안내 글(`placeholder`) | 플레이스홀더 |
| 포커스 링 | 키보드 포커스 표시 | 초점, 외곽선 |
| 상단선 | 묶음 위쪽의 진한 2px 선(Card · Table · 폼 구역) | 머리선 |
| 모달 | `dialog` · `alert-dialog`. 결정을 받는 것은 확인 모달 | 대화상자 |
| 스켈레톤 | 내용이 들어올 자리를 회색 면으로 잡은 것 | 자리 표시 |
