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
