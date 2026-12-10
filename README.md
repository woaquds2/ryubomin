# 보민 메신저 — 설치 순서

## 폴더 구성

```
index.html
style.css
app.js
manifest.webmanifest
icons/icon.svg, icon-192.png, icon-512.png, apple-touch-icon.png
.github/workflows/reply.yml
.github/scripts/reply.py
```

`data/config.json`과 `data/chat.json`은 올리지 않아도 됩니다. 앱을 처음 설정할 때 암호화된 상태로 직접 만듭니다.

> 가이드와 다른 점: 대화 데이터는 `main`이 아니라 같은 저장소의 **`data` 브랜치**에 저장됩니다. 메시지마다 GitHub Pages가 다시 빌드되는 일(시간당 빌드 제한)과 코드 수정과의 충돌을 피하려는 것입니다. 이 브랜치는 처음 설정할 때 앱이 자동으로 만듭니다.

## GitHub에서 할 일

1. **저장소 만들기**: New repository → Public.
2. **파일 올리기**: zip을 풀어 위 구조 그대로 `main`에 올립니다. `.github` 폴더는 숨김 폴더라 업로드 창에서 안 보일 수 있으니, Add file → Create new file에서 이름 칸에 `.github/workflows/reply.yml`처럼 경로를 쓰고 내용을 붙여 넣어도 됩니다.
3. **암호 열쇠 정하기**: 폰에서 앱을 처음 열고 '새 열쇠 만들기' → '열쇠 복사'. (아래 7번을 먼저 해도 됩니다.)
4. **Secrets 넣기**: Settings → Secrets and variables → Actions → New repository secret
   - `AI_API_KEY`: console.anthropic.com에서 만든 Claude API 키
   - `VAULT_KEY`: 3번의 열쇠
5. **Actions 쓰기 권한**: Settings → Actions → General → Workflow permissions → Read and write permissions → Save.
6. **Pages 켜기**: Settings → Pages → Branch `main`, 폴더 `/ (root)` → Save. 몇 분 뒤 `https://아이디.github.io/저장소/`.
7. **GitHub 토큰**: 프로필 → Settings → Developer settings → Personal access tokens → Fine-grained tokens → 이 저장소만 선택 → 권한 **Contents: Read and write**, **Actions: Read and write**.
8. **폰에 깔기**: 사파리로 Pages 주소 → 공유 → 홈 화면에 추가 → 홈 화면 아이콘으로 열고 저장소 이름, 토큰, 열쇠 입력 → 시작하기.
9. **캐릭터 넣기**: 오른쪽 위 톱니바퀴 → 캐릭터 프롬프트, 말투 예시, 프사 → 저장.

## 알아 두면 좋은 것

- 모델 기본값은 `claude-sonnet-5-5`. 설정 화면 '모델 이름'에서 `claude-haiku-5-5`(더 싸고 빠름) 등으로 바꿀 수 있습니다.
- 보내고 3초(설정에서 변경) 동안 더 보낸 메시지는 한 번에 묶어서 답장을 받습니다.
- 답장 하나에 GitHub Actions가 보통 20~40초 걸립니다. 공개 저장소라 Actions 사용 시간은 무료입니다.
- 답장이 안 오면 저장소 Actions 탭 → 실패한 `reply` 작업 → 빨간 줄의 로그를 확인하세요. 한국어로 원인이 찍히게 해 두었습니다.
- 아이폰은 사파리와 홈 화면 앱의 저장공간이 따로라, 홈 화면 앱에서 세 가지를 다시 넣어야 합니다. 열쇠는 메모장에 따로 보관하세요. 열쇠를 잃어버리면 기존 대화는 열 수 없습니다.

---

## 업데이트: 그림(NovelAI) · 미니홈피

### 바뀐 파일
- `index.html`, `style.css`, `app.js` — 저장소 첫 화면에 끌어다 놓으면 덮어써져요.
- `.github/workflows/reply.yml`, `.github/scripts/reply.py` — 점(.) 폴더라 업로드가 안 될 수 있으니, 저장소에서 파일을 열고 연필(Edit) → 전체 선택 → 새 내용 붙여 넣기 → Commit changes.

### Secrets 하나 추가
- `NAI_TOKEN`: NovelAI 사이트 → 설정 → Account → **Get Persistent API Token**

### 앱 설정
- **그림 (NovelAI)**: '보민이 가끔 사진 보내기' 켜기, 그림체 / 캐릭터 / 네거티브 태그 넣기
- **미니홈피**: '미니홈피 쓰기' 켜기, 공유 암호(체리톡 주인과 같은 값), 홈피 주소(기본 `bomin`, 체리톡에서 이 주소로 일촌 신청이 와요), 소개·기분·일촌명, 하루 글 수와 시간
- 앱 이름은 앱이 처음 켜질 때 랜덤 8자로 자동으로 만들어지고 바뀌지 않아요. (암호화된 설정에 저장)
- 저장하면 보민 홈피 정보가 올라가요. 그다음 집 모양 버튼 → **체리톡에 일촌 신청** (또는 체리톡 쪽 신청 수락)

### 쓰는 법
- 채팅 그림 오른쪽 위 **⋯** → 그림 다시 뽑기 / 프롬 고쳐서 그리기
- 미니홈피 글 오른쪽 **⋯** → 글 고치기 / 그림 다시 뽑기 / 프롬 고쳐서 그리기 / 글 지우기
- 예약 작업은 매시 17분쯤 돌아요. 올릴 시간이면 글을 올리고, 새 댓글·방명록에 답글을 달아요(한 번에 각각 3개까지).

### 알아 둘 것
- 채팅 그림은 대화처럼 암호화해서 `data` 브랜치에 저장돼요. 미니홈피 사진은 공개 주소로 올라가요.
- 미니홈피 사진 주소에는 공유 암호가 들어가요(같이 쓰는 설명서의 방식). 사진 링크를 아무 데나 붙이지 마세요.

---

## 업데이트: 체리톡 통합 가이드 반영

- 설정 → 미니홈피: 생일, 스킨(기본/채미소), 바탕·포인트·수첩 색, '일촌 신청 자동으로 받기', '일촌 새 글에 공감·댓글 달기'
- 미니홈피 화면: 홈피 주소로 일촌 신청, 같은 공간의 홈피 목록, 일촌 새 글(보민 이름으로 공감), 일촌평
- 날짜는 2004년으로 보이고, 보민 글·댓글은 2004년 대학생 싸이월드 느낌으로 써요
- 댓글 앞에 @이름을 붙이지 않아요

---

## 업데이트: 체리톡 미니홈피로 바꾸기

체리톡 미니홈피 코드(minihompy.js · skin.css · mm.js)를 기준으로 미니홈피 화면을 새로 짰어요.

### 새 파일 · 바뀐 파일
- 새로: `hompy.js`, `hompy.css`, `cy/` 폴더 (skin.css, mm.js, bg1.png, deco1~8.png)
- 바뀜: `index.html`, `app.js`, `.github/scripts/reply.py`

### 홈피 둘
- **나희 홈피**: 내가 쓰는 홈피. 사진첩 글쓰기, 오늘의 기분, 방명록 답글.
- **보민 홈피**: 보민이 알아서 운영. 미니룸(도트 방)도 여기 있어요.
- 앱에서 하는 공감 · 댓글 · 방명록 · 일촌평은 모두 나희 이름으로 남아요.
- 파도타기로 일촌 홈피(체리톡 쪽)도 구경하고 방명록 · 일촌평을 남길 수 있어요.

### 화면
- 폰: 체리톡 모바일 모양 (홈 · 새 글 · 사진첩 · 방명록 탭)
- 넓은 화면(가로 760px 이상): 싸이월드 PC 스킨. 관리에서 스킨을 '채미소'로 고르면 검정 별 배경 · 장식 그림.

### 보민이 알아서 하는 것 (설정에서 켜고 끄기)
- 사진첩 글, 댓글 · 방명록 답글, 일촌 새 글 · 나희 글 반응
- 오늘의 기분 바꾸기, 모르는 학교 사람들 댓글, 프사 가끔 바꾸기, 나희 홈피 방명록 · 일촌평

### 체리톡 주인이 할 일
체리톡 서버에 `hompy-all.sql`을 돌려 둬야 일촌(ig_friends) · 홈피 주소 · 스킨이 저장돼요.
