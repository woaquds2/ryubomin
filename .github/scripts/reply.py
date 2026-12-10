"""보민 메신저 작업 스크립트.

TASK 환경 변수에 따라 하는 일이 다르다.
  reply  : 대화 답장 (+ '(사진: …)'이면 NovelAI로 그림)
  redraw : 그림 다시 그리기. TARGET = 'chat:<메시지id>' 또는 'post:<글id>'
  post   : 미니홈피 사진첩에 지금 글 올리기 (+ 답글)
  hompy  : 예약 실행. 올릴 시간이면 글 올리기 + 댓글·방명록 답글

현재 폴더 = data 브랜치를 체크아웃한 저장소.
토큰, 공유 암호 같은 비밀값은 로그에 찍지 않는다.
"""

import base64
import io
import json
import os
import random
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
import zipfile
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

BRANCH = os.environ.get("DATA_BRANCH", "data")
TASK = (os.environ.get("TASK") or "reply").strip()
TARGET = (os.environ.get("TARGET") or "").strip()

CONFIG_PATH = "data/config.json"
CHAT_PATH = "data/chat.json"
HOMPY_PATH = "data/hompy.json"
IMG_DIR = "data/img"

CLAUDE_URL = "https://api.anthropic.com/v1/messages"
NAI_URL = "https://image.novelai.net/ai/generate-image"
NAI_MODEL = "nai-diffusion-4-5-full"
USER_AGENT = "BominMessenger/1.0 (personal app)"
SB_URL = "https://yhvigzldqvtvrodzzlut.supabase.co"
SB_KEY = "sb_publishable_EP9sLwdQilOYFyFy5hAs1Q_ssqNMW3z"

DEFAULT_HOMPY = {
    "enabled": False, "space": "", "app": "", "addr": "bomin", "intro": "", "nick": "", "mood": "",
    "birth": "", "theme": "", "skin": "", "point": "", "cover": "",
    "posts_per_day": 2, "active_start": 10, "active_end": 24, "reply_enabled": True, "avatar_url": "",
    "auto_accept": True, "feed_comment": True,
}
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
    "nai_enabled": False,
    "nai_style": "masterpiece, best quality",
    "nai_char": "",
    "nai_negative": "",
    "hompy": DEFAULT_HOMPY,
}
NEG_BASE = ("nsfw, nude, lowres, bad anatomy, bad hands, missing fingers, extra digits, fewer digits, "
            "text, logo, signature, watermark, username, error, cropped, worst quality, low quality, "
            "jpeg artifacts, blurry")
PHOTO = re.compile(r"\(\s*사진\s*[:：]\s*(.+?)\s*\)")
WEEKDAYS = "월화수목금토일"
EMPTY_CHAT = {"messages": [], "summary": "", "summary_until": None}
EMPTY_HOMPY = {"posts": {}, "requests": {}, "replied_comments": [], "replied_guest": [], "post_log": [],
               "commented_posts": []}


class TaskError(Exception):
    """사람이 읽을 수 있는 실패 이유."""


# ================= 암호화 =================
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


def save_bytes(path, raw: bytes):
    """그림 파일: [iv 12바이트][암호문+태그] 그대로 저장."""
    iv = os.urandom(12)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(iv + AESGCM(get_key()).encrypt(iv, raw, None))


def load_config():
    data = load(CONFIG_PATH) or {}
    cfg = {**DEFAULT_CONFIG, **data}
    cfg["hompy"] = {**DEFAULT_HOMPY, **(data.get("hompy") or {})}
    return cfg


def load_chat():
    return {**EMPTY_CHAT, **(load(CHAT_PATH) or {})}


def load_hompy():
    h = load(HOMPY_PATH) or {}
    return {**json.loads(json.dumps(EMPTY_HOMPY)), **h}


# ================= git =================
def git(*args, check=True):
    return subprocess.run(["git", *args], check=check, capture_output=True, text=True)


def commit(apply, message):
    """받아오기 → 다시 적용 → 올리기. apply()가 False면 저장 안 함."""
    for attempt in range(6):
        git("fetch", "origin", BRANCH)
        git("reset", "--hard", f"origin/{BRANCH}")
        if not apply():
            print("바뀐 게 없어서 저장 안 함.")
            return False
        git("add", "-A", "data")
        if not git("status", "--porcelain").stdout.strip():
            return False
        git("commit", "-m", message)
        if git("push", "origin", f"HEAD:{BRANCH}", check=False).returncode == 0:
            print("저장 완료")
            return True
        print(f"푸시 충돌, 다시 시도 ({attempt + 1})")
        time.sleep(1.5 * (attempt + 1))
    raise TaskError("저장소에 저장하지 못했어요 (계속 충돌).")


# ================= 시간 =================
def zone(cfg):
    try:
        return ZoneInfo(cfg.get("timezone") or "Asia/Seoul")
    except Exception:
        return ZoneInfo("Asia/Seoul")


def now_label(cfg, year=None):
    n = datetime.now(zone(cfg))
    ampm = "오전" if n.hour < 12 else "오후"
    h = n.hour % 12 or 12
    y = year or n.year
    wd = "" if year else f" ({WEEKDAYS[n.weekday()]})"
    return f"{y}년 {n.month}월 {n.day}일{wd} {ampm} {h}:{n.minute:02d}"


def iso_now(offset_ms=0):
    t = datetime.now(timezone.utc) + timedelta(milliseconds=offset_ms)
    return t.isoformat(timespec="milliseconds").replace("+00:00", "Z")


def new_id(n=12):
    return uuid.uuid4().hex[:n]


# ================= Claude =================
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
    headers = {"content-type": "application/json", "x-api-key": api_key, "anthropic-version": "2023-06-01"}
    for attempt in range(4):
        req = urllib.request.Request(CLAUDE_URL, data=body, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=120) as res:
                data = json.loads(res.read().decode("utf-8"))
            return "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text").strip()
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")
            if e.code in (429, 500, 502, 503, 529) and attempt < 3:
                print(f"Claude API {e.code}, 다시 시도")
                time.sleep(3 * (attempt + 1))
                continue
            raise TaskError(f"Claude API 오류 {e.code}: {detail[:300]}")
        except urllib.error.URLError as e:
            if attempt < 3:
                time.sleep(3 * (attempt + 1))
                continue
            raise TaskError(f"Claude API 연결 실패: {e.reason}")


def ask_one(cfg, system, prompt, max_tokens=600):
    return call_claude(cfg, system, [{"role": "user", "content": prompt}], max_tokens=max_tokens)


# ================= 프롬프트 =================
def persona(cfg, summary="", hompy=False):
    char, user = cfg["character_name"], cfg["user_name"]
    parts = [f"너는 '{char}'(이)다. '{user}'와 메신저로 이야기하는 사이다."]
    if cfg.get("prompt", "").strip():
        parts.append("[캐릭터 설정]\n" + cfg["prompt"].strip())
    if cfg.get("style_examples", "").strip():
        parts.append("[말투 예시]\n" + cfg["style_examples"].strip())
    if summary.strip():
        parts.append("[지금까지 있었던 일 (기억)]\n" + summary.strip())
    if hompy:
        parts.append("[현재 시각]\n" + now_label(cfg, year=2004))
        parts.append("[미니홈피 배경]\n미니홈피는 2004년이 배경이다. 2004년 대학생이 싸이월드에 쓰듯 쓴다. "
                     "스마트폰, 카톡, SNS, 요즘 유행어처럼 2004년 이후의 것은 꺼내지 않는다.")
    else:
        parts.append("[현재 시각]\n" + now_label(cfg))
    return "\n\n".join(parts)


def nai_ready(cfg):
    return bool(cfg.get("nai_enabled")) and bool(os.environ.get("NAI_TOKEN", "").strip())


def build_system(cfg, summary):
    n = int(cfg.get("max_bubbles") or 4)
    char = cfg["character_name"]
    rules = [
        "- 실제 사람이 메신저로 문자 보내듯 짧고 자연스럽게 쓴다.",
        f"- 말풍선을 나누려면 줄을 바꾼다. 한 줄이 말풍선 하나다. 최대 {n}줄.",
        "- 빈 줄을 넣지 않는다.",
        f"- 행동 묘사(*…*), 괄호 지문, 따옴표, '{char}:' 같은 이름표는 쓰지 않는다.",
        "- 문자 내용만 쓴다.",
    ]
    if nai_ready(cfg):
        rules.append("- 사진을 보낼 땐 말풍선 하나를 통째로 (사진: 무엇을 찍은 사진인지 한 줄). 가끔만.")
    return persona(cfg, summary) + "\n\n[답장 규칙]\n" + "\n".join(rules)


def msg_text(m):
    if m.get("caption") is not None and not m.get("text"):
        return f"(사진: {m['caption']})"
    return (m.get("text") or "").strip()


def to_api_messages(msgs):
    out = []
    for m in msgs:
        role = "user" if m["role"] == "user" else "assistant"
        text = msg_text(m)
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
    convo = "\n".join(f"{user if m['role'] == 'user' else char}: {msg_text(m)}" for m in chunk)
    prompt = (
        f"'{char}'와 '{user}'의 메신저 대화 기억을 정리해 줘.\n\n"
        f"[기존 기억]\n{old_summary.strip() or '(없음)'}\n\n"
        f"[새로 추가된 대화]\n{convo}\n\n"
        "기존 기억과 새 대화를 합쳐서 한국어로 다시 정리해 줘. "
        "중요한 사실, 있었던 일, 약속, 서로의 감정과 관계 변화, 자주 나온 화제와 호칭을 남기고 "
        "자잘한 인사는 뺀다. 1500자 이내, 짧은 문장의 목록으로."
    )
    return ask_one(cfg, "너는 대화 기록을 정리하는 비서다. 요약만 출력한다.", prompt, max_tokens=1500)


# ================= NovelAI =================
def style_prefix(cfg):
    s = (cfg.get("nai_style") or "").strip().strip(",").strip()
    return s or "masterpiece, best quality"


def negative(cfg):
    extra = (cfg.get("nai_negative") or "").strip().strip(",").strip()
    return NEG_BASE + (", " + extra if extra else "")


def to_tags(cfg, desc):
    look = (cfg.get("nai_char") or "").strip() or "(외모 태그 없음)"
    ask = f"""메신저로 보낸 사진 설명을 NovelAI(danbooru 태그) 프롬프트로 바꿔. 영어 태그만 쉼표로, 한 줄로.
사진 설명: {desc}
- 사람이 안 나오는 사진(물건, 풍경, 음식)이면 'no humans'를 넣고 장면 태그만.
- 보낸 사람 본인이 나오는 사진(셀카, 거울샷, 손)이면 '1boy'와 아래 외모 태그를 글자 그대로 넣어. 외모 태그: {look}
- 외모 태그는 가중치 문법(1.5::태그::, -1::태그::)까지 글자 그대로. -1:: ... :: 안의 태그는 빼라는 뜻이니 쓰지 마.
- 사람이 나오면 그 순간 상황에 맞는 표정 태그를 1~3개 골라 넣어. 늘 웃는 얼굴로 그리지 마.
- 그 밖의 다른 사람은 넣지 마. 노출이나 성적인 태그는 절대 넣지 마. 폰 사진 느낌.
- 그림체나 품질 태그(masterpiece 등)는 넣지 마."""
    tags = ask_one(cfg, "너는 이미지 프롬프트를 만드는 도구야. 태그 한 줄만 출력해.", ask, max_tokens=400)
    tags = " ".join(tags.split()).strip("`").strip()
    return style_prefix(cfg) + ", " + tags


def nai_draw(cfg, prompt):
    token = os.environ.get("NAI_TOKEN", "").strip()
    if not token:
        raise TaskError("NAI_TOKEN Secret이 비어 있어요.")
    person = "1boy" in prompt or "1girl" in prompt
    w, h = (832, 1216) if person else (1024, 1024)
    neg = negative(cfg)
    body = {
        "input": prompt, "model": NAI_MODEL, "action": "generate",
        "parameters": {
            "params_version": 3, "width": w, "height": h, "scale": 5, "steps": 28,
            "sampler": "k_euler_ancestral", "noise_schedule": "karras", "cfg_rescale": 0,
            "n_samples": 1, "ucPreset": 0, "qualityToggle": True,
            "seed": random.randint(1, 2**32 - 1),
            "negative_prompt": neg,
            "v4_prompt": {"caption": {"base_caption": prompt, "char_captions": []}, "use_coords": False, "use_order": True},
            "v4_negative_prompt": {"caption": {"base_caption": neg, "char_captions": []}, "legacy_uc": False},
        },
    }
    data = json.dumps(body).encode()
    headers = {"Content-Type": "application/json", "Authorization": "Bearer " + token, "User-Agent": USER_AGENT}
    reasons = {401: "NovelAI 토큰이 틀렸거나 만료됐어요 (Persistent API Token으로 다시 받기).",
               402: "Anlas가 부족해요.", 403: "NovelAI가 요청을 막았어요 (403).",
               400: "NovelAI가 요청을 거절했어요 (400). 모델 이름이 바뀌었을 수 있어요."}
    for attempt in range(4):
        req = urllib.request.Request(NAI_URL, data=data, method="POST", headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=150) as r:
                raw = r.read()
            break
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:200]
            if e.code in (429, 500, 502, 503) and attempt < 3:
                print(f"NovelAI {e.code}, 기다렸다가 다시 시도")
                time.sleep(8 * (attempt + 1))
                continue
            raise TaskError(reasons.get(e.code, f"NovelAI 오류 {e.code}") + f" {detail}")
        except urllib.error.URLError as e:
            if attempt < 3:
                time.sleep(5)
                continue
            raise TaskError(f"NovelAI 연결 실패: {e.reason}")
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        png = z.read(z.namelist()[0])
    return png_to_jpg(png), w, h


def png_to_jpg(png: bytes) -> bytes:
    from PIL import Image
    img = Image.open(io.BytesIO(png)).convert("RGB")
    out = io.BytesIO()
    img.save(out, "JPEG", quality=88, optimize=True)
    return out.getvalue()


# ================= Supabase (미니홈피) =================
class Hompy:
    def __init__(self, cfg):
        h = cfg["hompy"]
        self.space = (h.get("space") or "").strip()
        if self.space and not re.fullmatch(r"[A-Za-z0-9!@$&'()*+,;=:._-]+", self.space):
            raise TaskError("공유 암호에 한글이나 띄어쓰기가 있어서 보낼 수 없어요. 영문·숫자로 바꿔 주세요.")
        self.app = (h.get("app") or "").strip()
        self.home = f"{self.app}:bomin"
        self.name = cfg["character_name"]
        self.avatar = h.get("avatar_url") or ""

    def req(self, method, path, body=None, prefer=None):
        headers = {"apikey": SB_KEY, "x-space": self.space, "x-app": self.app,
                   "Content-Type": "application/json", "User-Agent": USER_AGENT}
        if prefer:
            headers["Prefer"] = prefer
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(SB_URL + "/rest/v1/" + path, data=data, method=method, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                text = r.read().decode("utf-8")
        except urllib.error.HTTPError as e:
            raise TaskError(f"미니홈피 서버 오류 {e.code}: {e.read().decode('utf-8', 'replace')[:200]}")
        return json.loads(text) if text.strip() else None

    def upload(self, name, jpg: bytes):
        sp = urllib.parse.quote(self.space, safe="")
        url = f"{SB_URL}/storage/v1/object/ig/{sp}/{name}"
        plain = {"apikey": SB_KEY, "Content-Type": "image/jpeg", "User-Agent": USER_AGENT}
        base = {**plain, "x-upsert": "true"}
        ids = {"x-space": self.space, "x-app": self.app}
        # 설명서 방식 → 덮어쓰기 없이(올리기 권한만 있어도 됨) → 헤더 더해서
        tries = [base, plain, {**plain, **ids}, {**base, **ids},
                 {**plain, **ids, "Authorization": "Bearer " + SB_KEY}]
        last = ""
        for headers in tries:
            req = urllib.request.Request(url, data=jpg, method="POST", headers=headers)
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    r.read()
                return f"{SB_URL}/storage/v1/object/public/ig/{sp}/{name}"
            except urllib.error.HTTPError as e:
                last = f"{e.code}: {e.read().decode('utf-8', 'replace')[:200]}"
        raise TaskError(f"사진 올리기 실패 {last}")


def clean_comment(text):
    text = " ".join((text or "").split())
    text = re.sub(r"^(@\S+\s*)+", "", text).strip().strip('"').strip()
    return text


def q(v):
    return urllib.parse.quote(str(v), safe=":,()")


# ================= 작업: 답장 =================
def index_after(msgs, msg_id):
    if not msg_id:
        return 0
    for i, m in enumerate(msgs):
        if m.get("id") == msg_id:
            return i + 1
    return 0


def draw_for_message(cfg, desc, prompt=None):
    """그림 한 장 → (파일경로, 바이트, 필드dict). 실패하면 TaskError."""
    prompt = (prompt or "").strip() or to_tags(cfg, desc)
    jpg, w, h = nai_draw(cfg, prompt)
    return jpg, {"nai": prompt, "w": w, "h": h}


def task_reply():
    cfg = load_config()
    chat = load_chat()
    msgs = chat.get("messages", [])
    if not msgs or msgs[-1].get("role") != "user":
        print("답장할 메시지가 없어요. 끝.")
        return

    anchor_id = msgs[-1]["id"]
    recent = int(cfg.get("recent_count") or 40)
    threshold = max(int(cfg.get("summarize_after") or 80), recent + 1)
    summary = chat.get("summary", "") or ""
    start = index_after(msgs, chat.get("summary_until"))

    summary_update = None
    if len(msgs) - start > threshold:
        cut = len(msgs) - recent
        try:
            new_summary = summarize(cfg, summary, msgs[start:cut])
            if new_summary:
                summary_update = (new_summary, msgs[cut - 1]["id"])
                summary, start = new_summary, cut
                print(f"기억 요약 갱신: 메시지 {cut}개까지")
        except TaskError as e:
            print(f"요약 실패, 이번엔 건너뜀: {e}")

    context = msgs[max(start, len(msgs) - threshold):]
    reply = call_claude(cfg, build_system(cfg, summary), to_api_messages(context))
    bubbles = split_bubbles(reply, cfg.get("max_bubbles"))
    if not bubbles:
        raise TaskError("답장이 비어 있어요.")

    new_msgs, files = [], {}
    for i, b in enumerate(bubbles):
        m = {"id": new_id(), "role": "assistant", "ts": iso_now(i * 400), "reply_to": anchor_id}
        photo = PHOTO.fullmatch(b)
        if photo and nai_ready(cfg):
            desc = photo.group(1)
            m.update({"text": "", "caption": desc})
            try:
                jpg, fields = draw_for_message(cfg, desc)
                path = f"{IMG_DIR}/{m['id']}-{new_id(6)}.bin"
                files[path] = jpg
                m.update(fields, img=path)
                print("사진 그림 완료")
            except TaskError as e:
                m["img_error"] = str(e)
                print(f"사진 그리기 실패: {e}")
        else:
            m["text"] = b
        new_msgs.append(m)
    print("답장:", " / ".join(msg_text(m) for m in new_msgs))

    def apply():
        latest = load_chat()
        lm = latest.setdefault("messages", [])
        if any(x.get("reply_to") == anchor_id for x in lm):
            return False
        pos = index_after(lm, anchor_id)
        if pos == 0:
            return False
        for path, raw in files.items():
            save_bytes(path, raw)
        lm[pos:pos] = new_msgs
        if summary_update:
            latest["summary"], latest["summary_until"] = summary_update
        save(CHAT_PATH, latest)
        return True

    commit(apply, "chat: reply")


# ================= 작업: 다시 그리기 =================
def task_redraw():
    kind, _, target = TARGET.partition(":")
    if kind == "chat":
        redraw_chat(target)
    elif kind == "post":
        redraw_post(target)
    else:
        raise TaskError("다시 그릴 대상이 없어요.")


def redraw_chat(msg_id):
    cfg = load_config()
    chat = load_chat()
    msg = next((m for m in chat["messages"] if m.get("id") == msg_id), None)
    if not msg:
        raise TaskError("그 메시지를 찾을 수 없어요.")
    req = msg.get("naiReq") or {}
    prompt = (req.get("prompt") or "").strip() or msg.get("nai") or ""
    error, jpg, fields = None, None, None
    try:
        jpg, fields = draw_for_message(cfg, msg.get("caption") or "", prompt)
    except TaskError as e:
        error = str(e)
    new_path = f"{IMG_DIR}/{msg_id}-{new_id(6)}.bin"

    def apply():
        latest = load_chat()
        m = next((x for x in latest["messages"] if x.get("id") == msg_id), None)
        if not m:
            return False
        m.pop("naiReq", None)
        if error:
            m["img_error"] = error
        else:
            old = m.get("img")
            if old and os.path.exists(old):
                os.remove(old)
            save_bytes(new_path, jpg)
            m.update(fields, img=new_path)
            m.pop("img_error", None)
        save(CHAT_PATH, latest)
        return True

    commit(apply, "chat: redraw")
    if error:
        raise TaskError(error)


def redraw_post(post_id):
    cfg = load_config()
    hp = Hompy(cfg)
    if not hp.space or not hp.app:
        raise TaskError("미니홈피 공유 암호나 앱 이름이 설정되지 않았어요.")
    rows = hp.req("GET", f"ig_posts?select=*&id=eq.{q(post_id)}")
    if not rows:
        raise TaskError("그 글을 찾을 수 없어요.")
    post = rows[0]
    hompy = load_hompy()
    rec = hompy["posts"].get(post_id, {})
    req = hompy["requests"].get(post_id) or {}
    desc = rec.get("photo") or post.get("descr") or post.get("caption") or ""
    prompt = (req.get("prompt") or "").strip() or rec.get("nai") or ""
    error = None
    try:
        jpg, fields = draw_for_message(cfg, desc, prompt)
        url = hp.upload(f"{post_id}_{new_id(6)}.jpg", jpg)
        hp.req("PATCH", f"ig_posts?id=eq.{q(post_id)}", {"img_url": url, "descr": ""}, prefer="return=minimal")
    except TaskError as e:
        error = str(e)

    def apply():
        h = load_hompy()
        h["requests"].pop(post_id, None)
        r = h["posts"].setdefault(post_id, {})
        if error:
            r["error"] = error
        else:
            r.update(nai=fields["nai"], photo=desc, img_url=url)
            r.pop("error", None)
        save(HOMPY_PATH, h)
        return True

    commit(apply, "hompy: redraw")
    if error:
        raise TaskError(error)


# ================= 작업: 미니홈피 =================
def today_slots(cfg, day):
    h = cfg["hompy"]
    n = max(0, int(h.get("posts_per_day") or 0))
    s = max(0, min(23, int(h.get("active_start") or 0)))
    e = max(s + 1, min(24, int(h.get("active_end") or 24)))
    hours = list(range(s, e))
    if n >= len(hours):
        return set(hours)
    return set(random.Random(f"{day}-{h.get('app')}").sample(hours, n))


def due_to_post(cfg, hompy):
    now = datetime.now(zone(cfg))
    if now.hour not in today_slots(cfg, now.date().isoformat()):
        return False
    for at in hompy.get("post_log", [])[-10:]:
        t = datetime.fromisoformat(at.replace("Z", "+00:00")).astimezone(zone(cfg))
        if t.date() == now.date() and t.hour == now.hour:
            return False
    return True


def parse_json(text):
    m = re.search(r"\{.*\}", text, re.S)
    if not m:
        raise TaskError("글 내용을 읽을 수 없어요.")
    return json.loads(m.group(0))


def write_post(cfg, hp, hompy):
    chat = load_chat()
    recent = chat["messages"][-12:]
    char, user = cfg["character_name"], cfg["user_name"]
    convo = "\n".join(f"{user if m['role'] == 'user' else char}: {msg_text(m)}" for m in recent) or "(없음)"
    mine = hp.req("GET", f"ig_posts?select=caption,at&author=eq.{q(hp.home)}&order=at.desc&limit=5") or []
    past = "\n".join("- " + (p.get("caption") or "").replace("\n", " / ") for p in mine) or "(없음)"
    photo_rule = ("사진을 같이 올릴 거면 photo에 무엇을 찍은 사진인지 한 줄로, 사진 없이 글만이면 빈칸."
                  if nai_ready(cfg) else "photo는 사진 설명 한 줄(사진은 없이 설명만 올라감), 없어도 됨.")
    prompt = f"""지금 너의 미니홈피 사진첩에 글을 하나 올린다. 2004년 대학생 싸이월드 감성으로, 지금 시각과 요즘 있었던 일에 어울리게.

[최근 {user}와의 대화]
{convo}

[최근에 올린 글 (겹치지 않게)]
{past}

규칙:
- caption 첫 줄은 제목처럼 짧게, 그 아래 본문 1~3줄. 줄바꿈은 \\n.
- {user}와 나눈 사적인 대화를 그대로 옮기지 않는다. 다른 사람도 보는 공간이다.
- {photo_rule}
- 노출이나 성적인 내용은 쓰지 않는다.

JSON 하나만 출력: {{"caption": "...", "photo": "..."}}"""
    data = parse_json(ask_one(cfg, persona(cfg, chat.get("summary", ""), hompy=True), prompt, max_tokens=700))
    caption = (data.get("caption") or "").strip()
    photo = (data.get("photo") or "").strip()
    if not caption:
        raise TaskError("글이 비어 있어요.")

    post_id = f"{hp.app}_p{new_id(10)}"
    img_url, nai, err = "", "", None
    if photo and nai_ready(cfg):
        try:
            jpg, fields = draw_for_message(cfg, photo)
            nai = fields["nai"]
            img_url = hp.upload(f"{post_id}_{new_id(6)}.jpg", jpg)
        except TaskError as e:
            err = str(e)
            print(f"사진 그리기 실패, 설명만 올림: {e}")
    at = iso_now()
    hp.req("POST", "ig_posts", {
        "id": post_id, "space": hp.space, "app": hp.app, "author": hp.home, "author_name": hp.name,
        "avatar_url": hp.avatar, "at": at, "caption": caption,
        "descr": "" if img_url else photo, "img_url": img_url, "story": False,
    }, prefer="return=minimal")
    print("사진첩 글 올림:", caption.split("\n")[0])
    rec = {"photo": photo, "nai": nai, "img_url": img_url}
    if err:
        rec["error"] = err
    return post_id, rec, at


def reply_comments(cfg, hp, replied, limit=3):
    posts = hp.req("GET", f"ig_posts?select=id,caption&author=eq.{q(hp.home)}&order=at.desc&limit=20") or []
    if not posts:
        return []
    by_id = {p["id"]: p for p in posts}
    ids = ",".join(by_id)
    comments = hp.req("GET", f"ig_comments?select=*&post_id=in.({q(ids)})&order=at.asc") or []
    mine = f"{hp.app}:"
    answered = {c.get("to_id") for c in comments if (c.get("who") or "").startswith(mine)}
    cutoff = datetime.now(timezone.utc) - timedelta(days=3)
    done = []
    for c in comments:
        if len(done) >= limit:
            break
        if (c.get("who") or "").startswith(mine) or c["id"] in replied or c["id"] in answered:
            continue
        if c.get("at"):
            try:
                if datetime.fromisoformat(c["at"].replace("Z", "+00:00")) < cutoff:
                    continue
            except ValueError:
                pass
        post = by_id.get(c["post_id"], {})
        thread = "\n".join(f"{x.get('who_name')}: {x.get('text')}" for x in comments
                           if x["post_id"] == c["post_id"] and x is not c)[-1500:]
        prompt = (f"네 미니홈피 사진첩 글:\n{post.get('caption', '')}\n\n"
                  f"이 글의 다른 댓글:\n{thread or '(없음)'}\n\n"
                  f"{c.get('who_name') or '누군가'}가 단 댓글: {c.get('text', '')}\n\n"
                  "이 댓글에 짧은 답글을 한 줄로 단다. 앞에 @이름은 붙이지 않는다. 답글 내용만 출력.")
        text = clean_comment(ask_one(cfg, persona(cfg, hompy=True), prompt, max_tokens=200))
        if not text:
            continue
        hp.req("POST", "ig_comments", {
            "id": f"{hp.app}_c{new_id(10)}", "space": hp.space, "post_id": c["post_id"],
            "who": hp.home, "who_name": hp.name, "avatar_url": hp.avatar, "text": text, "to_id": c["id"],
        }, prefer="return=minimal")
        done.append(c["id"])
        print("댓글 답글 달았어요")
    return done


def reply_guestbook(cfg, hp, replied, limit=3):
    rows = hp.req("GET", f"ig_guest_list?select=*&host=eq.{q(hp.home)}&order=at.desc&limit=20") or []
    done = []
    for g in rows:
        if len(done) >= limit:
            break
        if g.get("reply") or not (g.get("body") or "").strip() or g["id"] in replied:
            continue
        if (g.get("author") or "").startswith(f"{hp.app}:"):
            continue
        prompt = (f"{g.get('author_name') or '누군가'}가 네 미니홈피 방명록에 글을 남겼다:\n{g['body']}\n\n"
                  "홈피 주인으로서 짧은 답글을 1~2줄로 단다. 답글 내용만 출력.")
        text = ask_one(cfg, persona(cfg, hompy=True), prompt, max_tokens=250).strip()
        if not text:
            continue
        hp.req("PATCH", f"ig_guest?id=eq.{q(g['id'])}", {"reply": text, "reply_at": iso_now()},
               prefer="return=minimal")
        done.append(g["id"])
        print("방명록 답글 달았어요")
    return done


def accept_requests(cfg, hp):
    """보민에게 온 일촌 신청을 알아서 받는다."""
    rows = hp.req("GET", f"ig_friends?select=*&to_home=eq.{q(hp.home)}&status=eq.wait") or []
    nick = (cfg["hompy"].get("nick") or "").strip()
    for f in rows:
        hp.req("PATCH", f"ig_friends?id=eq.{q(f['id'])}",
               {"status": "ok", "to_nick": nick, "to_name": hp.name}, prefer="return=minimal")
        print("일촌 신청 받았어요:", f.get("from_name") or f.get("from_home"))
    return len(rows)


def comment_friend_posts(cfg, hp, done_ids, limit=2):
    """일촌 새 글에 가끔 공감 + 댓글."""
    me = hp.home
    fin = hp.req("GET", f"ig_friends?select=*&to_home=eq.{q(me)}&status=eq.ok") or []
    fout = hp.req("GET", f"ig_friends?select=*&from_home=eq.{q(me)}&status=eq.ok") or []
    friends = {f["from_home"] for f in fin} | {f["to_home"] for f in fout}
    if not friends:
        return []
    posts = hp.req("GET", f"ig_posts?select=*&app=neq.{q(hp.app)}&order=at.desc&limit=30") or []
    cutoff = datetime.now(timezone.utc) - timedelta(days=2)
    fresh = []
    for p in posts:
        if p.get("author") not in friends or p["id"] in done_ids:
            continue
        try:
            if datetime.fromisoformat((p.get("at") or "").replace("Z", "+00:00")) < cutoff:
                continue
        except ValueError:
            continue
        fresh.append(p)
    done = []
    for p in fresh[:limit]:
        photo = f"\n(사진: {p['descr']})" if p.get("descr") else ("\n(사진 있음)" if p.get("img_url") else "")
        prompt = (f"일촌 {p.get('author_name') or ''}이(가) 미니홈피 사진첩에 올린 글:\n{p.get('caption', '')}{photo}\n\n"
                  "이 글에 댓글을 한 줄로 단다. 앞에 @이름은 붙이지 않는다. 댓글 내용만 출력.")
        text = clean_comment(ask_one(cfg, persona(cfg, hompy=True), prompt, max_tokens=200))
        if not text:
            continue
        hp.req("POST", "ig_likes", {"post_id": p["id"], "space": hp.space, "who": me, "who_name": hp.name},
               prefer="resolution=ignore-duplicates,return=minimal")
        hp.req("POST", "ig_comments", {
            "id": f"{hp.app}_c{new_id(10)}", "space": hp.space, "post_id": p["id"],
            "who": me, "who_name": hp.name, "avatar_url": hp.avatar, "text": text, "to_id": None,
        }, prefer="return=minimal")
        done.append(p["id"])
        print("일촌 새 글에 댓글 달았어요")
    return done


def task_hompy(force_post=False):
    cfg = load_config()
    h = cfg["hompy"]
    if not h.get("enabled") or not (h.get("space") or "").strip() or not (h.get("app") or "").strip():
        print("미니홈피가 꺼져 있거나 공유 암호·앱 이름이 없어요. 끝.")
        if force_post:
            raise TaskError("설정에서 미니홈피를 켜고 공유 암호를 넣은 뒤 저장해 주세요.")
        return
    hp = Hompy(cfg)
    hompy = load_hompy()
    new_post, c_done, g_done, f_done, errors = None, [], [], [], []

    if h.get("auto_accept"):
        try:
            accept_requests(cfg, hp)
        except TaskError as e:
            errors.append(str(e))

    if force_post or due_to_post(cfg, hompy):
        try:
            new_post = write_post(cfg, hp, hompy)
        except TaskError as e:
            errors.append(str(e))
    if h.get("reply_enabled"):
        for fn, key, bucket in ((reply_comments, "replied_comments", c_done), (reply_guestbook, "replied_guest", g_done)):
            try:
                bucket.extend(fn(cfg, hp, set(hompy.get(key, []))))
            except TaskError as e:
                errors.append(str(e))
    if h.get("feed_comment"):
        try:
            f_done = comment_friend_posts(cfg, hp, set(hompy.get("commented_posts", [])))
        except TaskError as e:
            errors.append(str(e))

    if new_post or c_done or g_done or f_done:
        def apply():
            x = load_hompy()
            if new_post:
                pid, rec, at = new_post
                x["posts"][pid] = rec
                x["post_log"] = (x.get("post_log", []) + [at])[-50:]
            x["replied_comments"] = (x.get("replied_comments", []) + c_done)[-500:]
            x["replied_guest"] = (x.get("replied_guest", []) + g_done)[-500:]
            x["commented_posts"] = (x.get("commented_posts", []) + f_done)[-500:]
            save(HOMPY_PATH, x)
            return True
        commit(apply, "hompy: update")
    if errors:
        for e in errors:
            print("문제:", e)
        if force_post and not new_post:
            raise TaskError(errors[0])


# ================= 시작 =================
def main():
    git("config", "user.name", "github-actions[bot]")
    git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com")
    try:
        if TASK == "reply":
            task_reply()
        elif TASK == "redraw":
            task_redraw()
        elif TASK == "post":
            task_hompy(force_post=True)
        elif TASK == "hompy":
            task_hompy()
        else:
            raise TaskError(f"모르는 작업이에요: {TASK}")
    except TaskError as e:
        sys.exit(f"실패: {e}")


if __name__ == "__main__":
    main()
