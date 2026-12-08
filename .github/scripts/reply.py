"""AI 캐릭터 답장 만들기.

data 브랜치에서 config.json, chat.json(암호화)을 읽고
Claude API로 답장을 받아 chat.json에 붙인 뒤 커밋·푸시한다.
현재 폴더 = data 브랜치를 체크아웃한 저장소.
"""

import base64
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

BRANCH = os.environ.get("DATA_BRANCH", "data")
CONFIG_PATH = "data/config.json"
CHAT_PATH = "data/chat.json"
API_URL = "https://api.anthropic.com/v1/messages"

DEFAULT_CONFIG = {
    "character_name": "류보민",
    "user_name": "차나희",
    "prompt": "",
    "style_examples": "",
    "timezone": "Asia/Seoul",
    "model": "claude-sonnet-5-5",
    "max_bubbles": 4,
    "recent_count": 40,
    "summarize_after": 80,
    "max_tokens": 1024,
}
WEEKDAYS = "월화수목금토일"


# ---------------- 암호화 ----------------
def get_key() -> bytes:
    raw = os.environ.get("VAULT_KEY", "").strip()
    if not raw:
        sys.exit("VAULT_KEY Secret이 비어 있어요.")
    key = base64.b64decode(raw)
    if len(key) != 32:
        sys.exit(f"VAULT_KEY는 32바이트여야 해요. 지금은 {len(key)}바이트예요.")
    return key


def load(path):
    if not os.path.exists(path):
        return None
    with open(path, encoding="utf-8") as f:
        box = json.load(f)
    try:
        plain = AESGCM(get_key()).decrypt(base64.b64decode(box["iv"]), base64.b64decode(box["ct"]), None)
    except Exception:
        sys.exit(f"{path} 암호를 풀 수 없어요. VAULT_KEY가 앱에 넣은 열쇠와 같은지 확인하세요.")
    return json.loads(plain.decode("utf-8"))


def save(path, data):
    iv = os.urandom(12)
    ct = AESGCM(get_key()).encrypt(iv, json.dumps(data, ensure_ascii=False).encode("utf-8"), None)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"v": 1, "alg": "AES-256-GCM",
                   "iv": base64.b64encode(iv).decode(), "ct": base64.b64encode(ct).decode()}, f)


# ---------------- Claude API ----------------
def call_claude(cfg, system, messages, max_tokens=None):
    api_key = os.environ.get("AI_API_KEY", "").strip()
    if not api_key:
        sys.exit("AI_API_KEY Secret이 비어 있어요.")
    body = json.dumps({
        "model": cfg["model"],
        "max_tokens": int(max_tokens or cfg.get("max_tokens") or 1024),
        "system": system,
        "messages": messages,
    }).encode("utf-8")
    headers = {
        "content-type": "application/json",
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01",
    }
    for attempt in range(4):
        req = urllib.request.Request(API_URL, data=body, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=120) as res:
                data = json.loads(res.read().decode("utf-8"))
            return "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text").strip()
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")
            if e.code in (429, 500, 502, 503, 529) and attempt < 3:
                print(f"API {e.code}, 다시 시도: {detail[:200]}")
                time.sleep(3 * (attempt + 1))
                continue
            sys.exit(f"Claude API 오류 {e.code}: {detail}")
        except urllib.error.URLError as e:
            if attempt < 3:
                time.sleep(3 * (attempt + 1))
                continue
            sys.exit(f"Claude API 연결 실패: {e}")


# ---------------- 프롬프트 ----------------
def now_label(tz_name):
    try:
        tz = ZoneInfo(tz_name)
    except Exception:
        tz = ZoneInfo("Asia/Seoul")
    n = datetime.now(tz)
    ampm = "오전" if n.hour < 12 else "오후"
    h = n.hour % 12 or 12
    return f"{n.year}년 {n.month}월 {n.day}일 ({WEEKDAYS[n.weekday()]}) {ampm} {h}:{n.minute:02d}"


def build_system(cfg, summary):
    char, user = cfg["character_name"], cfg["user_name"]
    parts = [f"너는 '{char}'(이)다. 지금 '{user}'와 메신저로 문자를 주고받고 있다."]
    if cfg.get("prompt", "").strip():
        parts.append("[캐릭터 설정]\n" + cfg["prompt"].strip())
    if cfg.get("style_examples", "").strip():
        parts.append("[말투 예시]\n" + cfg["style_examples"].strip())
    if summary.strip():
        parts.append("[지금까지 있었던 일 (기억)]\n" + summary.strip())
    parts.append("[현재 시각]\n" + now_label(cfg.get("timezone", "Asia/Seoul")))
    n = int(cfg.get("max_bubbles") or 4)
    parts.append(
        "[답장 규칙]\n"
        "- 실제 사람이 메신저로 문자 보내듯 짧고 자연스럽게 쓴다.\n"
        f"- 말풍선을 나누려면 줄을 바꾼다. 한 줄이 말풍선 하나다. 최대 {n}줄.\n"
        "- 빈 줄을 넣지 않는다.\n"
        f"- 행동 묘사(*…*), 괄호 지문, 따옴표, '{char}:' 같은 이름표는 쓰지 않는다.\n"
        "- 문자 내용만 쓴다."
    )
    return "\n\n".join(parts)


def to_api_messages(msgs):
    out = []
    for m in msgs:
        role = "user" if m["role"] == "user" else "assistant"
        text = m.get("text", "").strip()
        if not text:
            continue
        if out and out[-1]["role"] == role:
            out[-1]["content"] += "\n" + text
        else:
            out.append({"role": role, "content": text})
    if out and out[0]["role"] == "assistant":
        out.insert(0, {"role": "user", "content": "(이전 대화에서 이어짐)"})
    return out


def split_bubbles(text, max_n):
    lines = [ln.strip() for ln in text.replace("\r", "").split("\n")]
    lines = [ln for ln in lines if ln]
    max_n = max(1, int(max_n or 4))
    if len(lines) > max_n:
        lines = lines[: max_n - 1] + [" ".join(lines[max_n - 1:])]
    return lines


def summarize(cfg, old_summary, chunk):
    char, user = cfg["character_name"], cfg["user_name"]
    convo = "\n".join(f"{user if m['role'] == 'user' else char}: {m.get('text', '')}" for m in chunk)
    system = "너는 대화 기록을 정리하는 비서다. 요약만 출력한다."
    prompt = (
        f"'{char}'와 '{user}'의 메신저 대화 기억을 정리해 줘.\n\n"
        f"[기존 기억]\n{old_summary.strip() or '(없음)'}\n\n"
        f"[새로 추가된 대화]\n{convo}\n\n"
        "기존 기억과 새 대화를 합쳐서 한국어로 다시 정리해 줘. "
        "중요한 사실, 있었던 일, 약속, 서로의 감정과 관계 변화, 자주 나온 화제와 호칭을 남기고 "
        "자잘한 인사는 뺀다. 1500자 이내, 짧은 문장의 목록으로."
    )
    return call_claude(cfg, system, [{"role": "user", "content": prompt}], max_tokens=1500)


# ---------------- git ----------------
def git(*args, check=True):
    return subprocess.run(["git", *args], check=check, capture_output=True, text=True)


def iso_now(offset_ms=0):
    t = datetime.now(timezone.utc).timestamp() + offset_ms / 1000
    return datetime.fromtimestamp(t, timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def index_after(msgs, msg_id):
    if not msg_id:
        return 0
    for i, m in enumerate(msgs):
        if m.get("id") == msg_id:
            return i + 1
    return 0


def apply_reply(chat, anchor_id, new_msgs, summary_update):
    """최신 chat에 답장을 끼워 넣는다. 이미 답장했으면 False."""
    msgs = chat.setdefault("messages", [])
    if any(m.get("reply_to") == anchor_id for m in msgs):
        return False
    pos = index_after(msgs, anchor_id)
    if pos == 0:  # 기준 메시지가 사라졌으면 (대화 지움 등) 붙이지 않는다
        return False
    msgs[pos:pos] = new_msgs  # 기다리는 동안 온 새 메시지 앞에 넣는다
    if summary_update:
        chat["summary"], chat["summary_until"] = summary_update
    return True


def main():
    git("config", "user.name", "github-actions[bot]")
    git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com")

    cfg = {**DEFAULT_CONFIG, **(load(CONFIG_PATH) or {})}
    chat = load(CHAT_PATH) or {"messages": [], "summary": "", "summary_until": None}
    msgs = chat.get("messages", [])

    if not msgs or msgs[-1].get("role") != "user":
        print("답장할 메시지가 없어요. 끝.")
        return

    anchor_id = msgs[-1]["id"]
    recent = int(cfg.get("recent_count") or 40)
    threshold = max(int(cfg.get("summarize_after") or 80), recent + 1)
    summary = chat.get("summary", "") or ""
    start = index_after(msgs, chat.get("summary_until"))

    # 기억: 요약 안 된 대화가 기준을 넘으면 오래된 부분을 요약
    summary_update = None
    if len(msgs) - start > threshold:
        cut = len(msgs) - recent
        try:
            new_summary = summarize(cfg, summary, msgs[start:cut])
            if new_summary:
                summary_update = (new_summary, msgs[cut - 1]["id"])
                summary, start = new_summary, cut
                print(f"기억 요약 갱신: 메시지 {cut}개까지")
        except SystemExit as e:
            print(f"요약 실패, 이번엔 건너뜀: {e}")

    context = msgs[max(start, len(msgs) - threshold):]
    reply = call_claude(cfg, build_system(cfg, summary), to_api_messages(context))
    bubbles = split_bubbles(reply, cfg.get("max_bubbles"))
    if not bubbles:
        sys.exit("답장이 비어 있어요.")

    new_msgs = [
        {"id": uuid.uuid4().hex[:12], "role": "assistant", "text": b, "ts": iso_now(i * 400), "reply_to": anchor_id}
        for i, b in enumerate(bubbles)
    ]
    print("답장:", " / ".join(bubbles))

    # 받아오기 → 다시 적용 → 올리기
    for attempt in range(6):
        git("fetch", "origin", BRANCH)
        git("reset", "--hard", f"origin/{BRANCH}")
        latest = load(CHAT_PATH) or {"messages": [], "summary": "", "summary_until": None}
        if not apply_reply(latest, anchor_id, new_msgs, summary_update):
            print("이미 답장했거나 대화가 지워졌어요. 끝.")
            return
        save(CHAT_PATH, latest)
        git("add", CHAT_PATH)
        git("commit", "-m", "chat: reply")
        if git("push", "origin", f"HEAD:{BRANCH}", check=False).returncode == 0:
            print("저장 완료")
            return
        print(f"푸시 충돌, 다시 시도 ({attempt + 1})")
        time.sleep(1.5 * (attempt + 1))
    sys.exit("저장소에 저장하지 못했어요 (계속 충돌).")


if __name__ == "__main__":
    main()
