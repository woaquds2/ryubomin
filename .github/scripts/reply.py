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
NAI_MODEL = "nai-diffusion-5-full"   # NovelAI Diffusion V5 Full 고정 (다른 모델은 쓰지 않음)
USER_AGENT = "BominMessenger/1.0 (personal app)"
SB_URL = "https://yhvigzldqvtvrodzzlut.supabase.co"
SB_KEY = "sb_publishable_EP9sLwdQilOYFyFy5hAs1Q_ssqNMW3z"

DEFAULT_HOMPY = {
    "enabled": False, "space": "", "app": "", "addr": "bomin", "intro": "", "nick": "", "mood": "",
    "birth": "", "theme": "", "skin": "", "point": "", "cover": "",
    "posts_per_day": 2, "active_start": 10, "active_end": 24, "reply_enabled": True, "avatar_url": "",
    "auto_accept": True, "feed_comment": True,
    "mood_auto": True, "mob_comments": True, "pfp_auto": True, "visit_me": True, "homes": {},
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
               "commented_posts": [], "reacted_me": [], "crowded": [], "pfp_at": ""}
MOODS = ["기쁨", "행복", "설렘", "신남", "평범", "심심", "멍", "피곤", "졸림", "귀찮음", "바쁨", "배고픔",
         "외로움", "우울", "슬픔", "짜증", "화남", "사랑"]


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
    h = cfg["hompy"]
    homes = dict(h.get("homes") or {})
    old = {k: h.get(k) for k in ("intro", "nick", "addr", "birth", "theme", "skin", "point", "cover") if h.get(k)}
    homes["bomin"] = {**old, **(homes.get("bomin") or {})}
    homes.setdefault("me", {})
    h["homes"] = homes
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
                     "스마트폰, 카톡, SNS, 요즘 유행어처럼 2004년 이후의 것은 꺼내지 않는다.\n"
                     "다른 사람(일촌·친구) 글에 나온 시간·요일·낮밤은 그 사람이 사는 곳 기준이다. "
                     "내 쪽 시각과 안 맞아도 이상하다고 하거나 지적하지 않고, 글에 적힌 대로 받아들인다.")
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


def char_list(cfg):
    """설정의 이름 붙은 캐릭터 태그 목록. 예전 '캐릭터 태그' 칸은 보민 것으로 본다."""
    out = []
    for c in cfg.get("nai_chars") or []:
        name, tags = (c.get("name") or "").strip(), (c.get("tags") or "").strip().strip(",").strip()
        if name and tags:
            out.append({"name": name, "tags": tags})
    if not out and (cfg.get("nai_char") or "").strip():
        out.append({"name": cfg.get("character_name") or "류보민", "tags": cfg["nai_char"].strip()})
    return out


def name_hit(name, text):
    if name in text:
        return True
    return len(name) == 3 and name[1:] in text    # '보민이', '나희가' 처럼 성 빼고 불러도


def chars_in(cfg, desc):
    return [c for c in char_list(cfg) if name_hit(c["name"], desc or "")]


def to_tags_named(cfg, desc, found):
    """설명에 이름이 나온 캐릭터들 → 'base | 캐릭터1 | 캐릭터2' 프롬프트."""
    names = ", ".join(c["name"] for c in found)
    ask = f"""그림 설명을 NovelAI(danbooru 태그) 프롬프트 재료로 바꿔. 영어 태그만.
그림 설명: {desc}
나오는 사람: {names}
JSON 하나만 출력:
{{"count": "1boy, 1girl 처럼 사람 수 태그", "scene": "장소·구도·분위기·소품 태그(사람 외모 빼고)", "chars": {{"이름": "그 사람의 성별 태그(boy/girl) + 동작·자세·표정 태그 1~5개"}}}}
- chars에는 위 '나오는 사람' 이름을 글자 그대로 키로 써.
- 머리·눈·옷 같은 외모 태그는 넣지 마 (따로 붙여).
- 표정은 상황에 맞게. 늘 웃는 얼굴로 그리지 마.
- 노출이나 성적인 태그는 절대 넣지 마. 그림체·품질 태그도 넣지 마."""
    raw = ask_one(cfg, "너는 이미지 프롬프트를 만드는 도구야. JSON만 출력해.", ask, max_tokens=500)
    try:
        data = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
    except Exception:
        data = {}
    one = lambda x: " ".join(str(x or "").split()).strip(" ,`")
    count = one(data.get("count")) or ", ".join("1boy" for _ in found)
    scene = one(data.get("scene"))
    acts = data.get("chars") or {}
    base = ", ".join(x for x in [style_prefix(cfg), count, scene] if x)
    parts = [base]
    for c in found:
        parts.append(", ".join(x for x in [one(acts.get(c["name"])), c["tags"]] if x))
    return " | ".join(parts)


def to_tags(cfg, desc, who="bomin"):
    found = chars_in(cfg, desc)
    if found:
        return to_tags_named(cfg, desc, found)
    me_tags = next((c["tags"] for c in char_list(cfg) if c["name"] == (cfg.get("character_name") or "")), "")
    look = me_tags or (cfg.get("nai_char") or "").strip() or "(외모 태그 없음)"
    if who == "ext":
        self_rule = ("- 친구가 올린 사진이야. 사람이 나오면 설명에 맞게 1girl 또는 1boy를 넣고, "
                     "머리색·옷 같은 외모는 설명에 나온 것만 써. 지어내지 마.")
    elif who == "me":
        self_rule = ("- 올린 사람(여자) 본인이 나오는 사진이면 '1girl'을 넣고 얼굴은 안 보이게 "
                     "(from behind, head out of frame, faceless 같은 태그). 외모는 지어내지 마.")
    else:
        self_rule = (f"- 보낸 사람 본인이 나오는 사진(셀카, 거울샷, 손)이면 '1boy'와 아래 외모 태그를 글자 그대로 넣어. 외모 태그: {look}\n"
                     "- 외모 태그는 가중치 문법(1.5::태그::, -1::태그::)까지 글자 그대로. -1:: ... :: 안의 태그는 빼라는 뜻이니 쓰지 마.")
    ask = f"""메신저로 보낸 사진 설명을 NovelAI(danbooru 태그) 프롬프트로 바꿔. 영어 태그만 쉼표로, 한 줄로.
사진 설명: {desc}
- 사람이 안 나오는 사진(물건, 풍경, 음식)이면 'no humans'를 넣고 장면 태그만.
{self_rule}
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
    parts = [x.strip() for x in prompt.split("|")]
    base, chars = parts[0], [x for x in parts[1:] if x]
    person = bool(chars) or any(t in prompt for t in ("1boy", "1girl", "2boys", "2girls"))
    w, h = ((1216, 832) if len(chars) >= 2 else (832, 1216)) if person else (1024, 1024)
    neg = negative(cfg)
    xs = [0.5] if len(chars) <= 1 else [round(0.2 + 0.6 * i / (len(chars) - 1), 2) for i in range(len(chars))]
    ccap = [{"char_caption": c, "centers": [{"x": xs[i], "y": 0.5}]} for i, c in enumerate(chars)]
    ncap = [{"char_caption": "", "centers": [{"x": xs[i], "y": 0.5}]} for i in range(len(chars))]
    flat = ", ".join([base] + chars)
    body = {
        "input": flat, "model": NAI_MODEL, "action": "generate",
        "parameters": {
            "params_version": 3, "width": w, "height": h, "scale": 5, "steps": 28,
            "sampler": "k_euler_ancestral", "noise_schedule": "karras", "cfg_rescale": 0,
            "n_samples": 1, "ucPreset": 0, "qualityToggle": True,
            "seed": random.randint(1, 2**32 - 1),
            "negative_prompt": neg,
            "characterPrompts": [{"prompt": c, "uc": "", "center": {"x": xs[i], "y": 0.5}, "enabled": True} for i, c in enumerate(chars)],
            "v4_prompt": {"caption": {"base_caption": base, "char_captions": ccap}, "use_coords": len(chars) >= 2, "use_order": True},
            "v4_negative_prompt": {"caption": {"base_caption": neg, "char_captions": ncap}, "legacy_uc": False},
        },
    }
    model = NAI_MODEL
    headers = {"Content-Type": "application/json", "Authorization": "Bearer " + token, "User-Agent": USER_AGENT}
    reasons = {401: "NovelAI 토큰이 틀렸거나 만료됐어요 (Persistent API Token으로 다시 받기).",
               402: "Anlas가 부족해요.", 403: "NovelAI가 요청을 막았어요 (403).",
               400: "NovelAI가 V5 Full 요청을 거절했어요 (400)."}
    for attempt in range(4):
        body["model"] = model
        data = json.dumps(body).encode()
        print(f"NovelAI 모델: {model}")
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
RESERVED_APPS = {"cherrytalk", "cherry", "app", "test", "bomin", "me", "admin", "minihompy"}

class Hompy:
    def __init__(self, cfg):
        h = cfg["hompy"]
        self.space = (h.get("space") or "").strip()
        if self.space and not re.fullmatch(r"[A-Za-z0-9!@$&'()*+,;=:._-]+", self.space):
            raise TaskError("공유 암호에 한글이나 띄어쓰기가 있어서 보낼 수 없어요. 영문·숫자로 바꿔 주세요.")
        self.app = (h.get("app") or "").strip()
        if self.app in RESERVED_APPS:
            raise TaskError("앱 이름이 체리톡 것과 같아요. 앱에서 설정을 한 번 저장해 주세요.")
        self.home = f"{self.app}:bomin"
        self.me = f"{self.app}:me"
        homes = h.get("homes") or {}
        self.name = (homes.get("bomin") or {}).get("name") or cfg["character_name"]
        self.me_name = (homes.get("me") or {}).get("name") or cfg["user_name"]
        self.nick = (homes.get("bomin") or {}).get("nick") or h.get("nick") or ""
        self.avatar = h.get("avatar_url") or ""
        self.mob = f"{self.app}:mob:"

    def req(self, method, path, body=None, prefer=None, app=None):
        headers = {"apikey": SB_KEY, "x-space": self.space, "x-app": app or self.app,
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


def draw_for_message(cfg, desc, prompt=None, who="bomin"):
    """그림 한 장 → (바이트, 필드dict). 실패하면 TaskError."""
    prompt = (prompt or "").strip() or to_tags(cfg, desc, who)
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
    if post.get("app") != hp.app and str(post.get("author") or "").split(":")[0] != hp.app:
        return redraw_ext_post(cfg, post_id, desc, prompt)
    who = "me" if post.get("author") == hp.me else "bomin"
    error = None
    try:
        jpg, fields = draw_for_message(cfg, desc, prompt, who)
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


def redraw_ext_post(cfg, post_id, desc, prompt):
    """친구 글은 고칠 수 없으니, 그린 그림을 우리 data 브랜치에 암호화해서 두고 hompy.json 에 적는다."""
    error, jpg, fields = None, None, None
    try:
        jpg, fields = draw_for_message(cfg, desc, prompt, "ext")
    except TaskError as e:
        error = str(e)
    safe = re.sub(r"[^A-Za-z0-9_-]", "_", post_id)[:60]
    new_path = f"{IMG_DIR}/ext-{safe}-{new_id(6)}.bin"

    def apply():
        h = load_hompy()
        h["requests"].pop(post_id, None)
        r = h["posts"].setdefault(post_id, {})
        if error:
            r["error"] = error
        else:
            old = r.get("img")
            if old and os.path.exists(old):
                os.remove(old)
            save_bytes(new_path, jpg)
            r.update(nai=fields["nai"], photo=desc, img=new_path, ext=True)
            r.pop("error", None)
        save(HOMPY_PATH, h)
        return True

    commit(apply, "hompy: draw friend photo")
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


def recent(at, days):
    try:
        return datetime.fromisoformat((at or "").replace("Z", "+00:00")) >= datetime.now(timezone.utc) - timedelta(days=days)
    except ValueError:
        return False


def reply_comments(cfg, hp, replied, limit=3):
    """보민 글에 달린 댓글, 그리고 보민이 남의 글에 단 댓글에 달린 답글에 답한다."""
    posts = hp.req("GET", f"ig_posts?select=id,caption,author,author_name&author=eq.{q(hp.home)}&order=at.desc&limit=20") or []
    by_id = {p["id"]: p for p in posts}
    comments = []
    if by_id:
        comments = hp.req("GET", f"ig_comments?select=*&post_id=in.({q(','.join(by_id))})&order=at.asc") or []
    mine = hp.req("GET", f"ig_comments?select=id,post_id&who=eq.{q(hp.home)}&order=at.desc&limit=40") or []
    elsewhere = [c for c in mine if c["post_id"] not in by_id]
    if elsewhere:
        pids = sorted({c["post_id"] for c in elsewhere})
        for p in hp.req("GET", f"ig_posts?select=id,caption,author,author_name&id=in.({q(','.join(pids))})") or []:
            by_id[p["id"]] = p
        more = hp.req("GET", f"ig_comments?select=*&post_id=in.({q(','.join(pids))})&order=at.asc") or []
        my_ids = {c["id"] for c in elsewhere}
        comments += [c for c in more if c.get("to_id") in my_ids or c.get("who") == hp.home]
    answered = {c.get("to_id") for c in comments if c.get("who") == hp.home}
    done = []
    for c in comments:
        if len(done) >= limit:
            break
        who = c.get("who") or ""
        if who == hp.home or who.startswith(hp.mob) or c["id"] in replied or c["id"] in answered:
            continue
        if c.get("at") and not recent(c["at"], 3):
            continue
        post = by_id.get(c["post_id"], {})
        thread = "\n".join(f"{x.get('who_name')}: {x.get('text')}" for x in comments
                           if x["post_id"] == c["post_id"] and x is not c)[-1500:]
        whose = "네 미니홈피 사진첩 글" if post.get("author") == hp.home else f"{post.get('author_name') or '일촌'}의 사진첩 글 (네가 댓글을 단 글)"
        prompt = (f"{whose}:\n{post.get('caption', '')}\n\n"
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
        if g.get("author") == hp.home:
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
    nick = hp.nick.strip()
    for f in rows:
        hp.req("PATCH", f"ig_friends?id=eq.{q(f['id'])}",
               {"status": "ok", "to_nick": nick, "to_name": hp.name}, prefer="return=minimal", app=f.get("to_app") or hp.app)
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
    fresh.sort(key=lambda p: datetime.fromisoformat((p.get("at") or "").replace("Z", "+00:00")), reverse=True)   # 시간대 달라도 실제 시각 순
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


def awake(cfg):
    h = cfg["hompy"]
    hr = datetime.now(zone(cfg)).hour
    s, e = int(h.get("active_start") or 0), int(h.get("active_end") or 24)
    return s <= hr < e


def field(text, key):
    m = re.search(rf"^[ \t]*{key}[ \t]*[:：][ \t]*(.*)$", text or "", re.M)
    v = (m.group(1).strip() if m else "").strip("\"' ")
    return "" if v in ("비워", "없음", "(없음)") else v


def react_me_posts(cfg, hp, done_ids, limit=2):
    """나희가 올린 글에 보민 반응: 공감은 자주, 댓글은 가끔."""
    posts = hp.req("GET", f"ig_posts?select=*&author=eq.{q(hp.me)}&order=at.desc&limit=10") or []
    todo = [p for p in posts if p["id"] not in done_ids and recent(p.get("at"), 2)][:limit]
    done = []
    for p in todo:
        cms = hp.req("GET", f"ig_comments?select=who_name,text&post_id=eq.{q(p['id'])}&order=at.asc") or []
        cm = "\n".join(f"- {c.get('who_name')}: {c.get('text')}" for c in cms) or "(없음)"
        photo = p.get("descr") or ("(사진 첨부)" if p.get("img_url") else "(사진 없음)")
        prompt = (f"{hp.me_name}이(가) 미니홈피 사진첩에 글을 올렸어.\n- 사진: {photo}\n- 글: {p.get('caption') or '(없음)'}\n- 달린 댓글:\n{cm}\n\n"
                  "- 실제처럼. 대부분은 공감만 눌러. 댓글은 네 성격상 진짜 한마디 하고 싶을 때만. 비슷한 말이 이미 있으면 달지 마. @이름 붙이지 마.\n\n"
                  "# 형식\n좋아요: 예 또는 아니오\n댓글: (달 거면 한 줄, 안 달면 비워)")
        text = ask_one(cfg, persona(cfg, hompy=True), prompt, max_tokens=200)
        if field(text, "좋아요").startswith("예"):
            hp.req("POST", "ig_likes", {"post_id": p["id"], "space": hp.space, "who": hp.home, "who_name": hp.name},
                   prefer="resolution=ignore-duplicates,return=minimal")
        c = clean_comment(field(text, "댓글"))
        if c and random.random() < 0.6:
            hp.req("POST", "ig_comments", {
                "id": f"{hp.app}_c{new_id(10)}", "space": hp.space, "post_id": p["id"],
                "who": hp.home, "who_name": hp.name, "avatar_url": hp.avatar, "text": c, "to_id": None,
            }, prefer="return=minimal")
        done.append(p["id"])
        print("나희 글에 반응했어요")
    return done


def mob_comments(cfg, hp, done_ids, limit=2):
    """모르는 학교 사람들 댓글 (글마다 한 번)."""
    posts = hp.req("GET", f"ig_posts?select=*&author=in.({q(hp.home + ',' + hp.me)})&order=at.desc&limit=10") or []
    todo = [p for p in posts if p["id"] not in done_ids and recent(p.get("at"), 3)][:limit]
    done = []
    for p in todo:
        done.append(p["id"])
        n = random.choice([0, 1, 1, 2, 3])
        if not n:
            continue
        who = hp.name if p.get("author") == hp.home else hp.me_name
        photo = p.get("descr") or ("(사진 첨부)" if p.get("img_url") else "(사진 없음)")
        prompt = (f"이번엔 너 말고, {who}의 미니홈피 사진첩 글에 댓글을 다는 학교 사람들(일촌, 과 동기·선후배·동아리 사람 등) {n}명을 지어서 써.\n"
                  f"- 글쓴이: {who}\n- 사진: {photo}\n- 글: {p.get('caption') or '(없음)'}\n\n"
                  "- 2004년 대학생 싸이월드 댓글 느낌. 사람마다 말투 다르게. 짧게 한 줄. 이모티콘, 외계어는 그 사람이 쓸 법할 때만.\n"
                  f"- {who}의 평판, 성격에 맞는 반응으로. @이름 붙이지 마. 노출이나 성적인 말은 쓰지 마.\n"
                  "- 이름은 흔한 한국 이름 세 글자.\n\n# 형식\n한 줄에 한 명씩:\n이름 | 댓글")
        text = ask_one(cfg, persona(cfg, hompy=True), prompt, max_tokens=400)
        k = 0
        for row in text.split("\n"):
            m = re.match(r"^\s*[-*·]?\s*([가-힣]{2,4})\s*[|｜:：]\s*(.+)$", row)
            if not m or k >= n:
                continue
            k += 1
            hp.req("POST", "ig_comments", {
                "id": f"{hp.app}_c{new_id(10)}", "space": hp.space, "post_id": p["id"],
                "who": hp.mob + m.group(1), "who_name": m.group(1), "avatar_url": "",
                "text": clean_comment(m.group(2))[:120], "to_id": None,
            }, prefer="return=minimal")
        print(f"모브 댓글 {k}개")
    return done


def change_mood(cfg, hp):
    rows = hp.req("GET", f"ig_homes?select=mood,mood_at&id=eq.{q(hp.home)}") or []
    cur = (rows[0] if rows else {}) or {}
    hours = 99
    if cur.get("mood_at"):
        try:
            hours = (datetime.now(timezone.utc) - datetime.fromisoformat(cur["mood_at"].replace("Z", "+00:00"))).total_seconds() / 3600
        except ValueError:
            pass
    if hours <= 8 or random.random() >= min(1, (hours - 8) / 10):
        return False
    text = ask_one(cfg, persona(cfg, hompy=True),
                   f"미니홈피 '오늘의 기분'을 골라. 요즘 네 상태에 맞게.\n- 지금 걸린 것: {cur.get('mood') or '없음'}\n"
                   f"- 고를 수 있는 것: {', '.join(MOODS)}\n\n# 형식\n기분: (목록에서 하나)", max_tokens=60)
    m = field(text, "기분") or text
    mood = next((x for x in MOODS if x in m), "")
    if not mood:
        return False
    hp.req("POST", "ig_homes?on_conflict=id", {"id": hp.home, "space": hp.space, "app": hp.app, "name": hp.name,
                                                "mood": mood, "mood_at": iso_now()},
           prefer="resolution=merge-duplicates,return=minimal")
    print("기분 바꿨어요:", mood)
    return True


def visit_me(cfg, hp):
    """나희 홈피 방명록 · 일촌평."""
    did = []
    rows = hp.req("GET", f"ig_guest_list?select=at,body&host=eq.{q(hp.me)}&author=eq.{q(hp.home)}&order=at.desc&limit=6") or []
    hg = 72
    if rows:
        try:
            hg = (datetime.now(timezone.utc) - datetime.fromisoformat(rows[0]["at"].replace("Z", "+00:00"))).total_seconds() / 3600
        except ValueError:
            pass
    if hg > 36 and random.random() < min(0.5, (hg - 36) / 96):
        old = "\n".join(f"- {r.get('body')}" for r in rows) or "(없음)"
        text = ask_one(cfg, persona(cfg, hompy=True),
                       f"{hp.me_name}의 미니홈피에 들렀어. 방명록에 글을 남겨. 지나가다 생각난 말, 근황, 할 말 같은 걸로. 네 성격대로, 1~3줄.\n"
                       f"# 네가 최근 남긴 방명록 (겹치지 않게)\n{old}\n\n# 형식\n방명록: (남길 글. 줄을 나누려면 / )", max_tokens=300)
        v = field(text, "방명록")
        if v:
            body = "\n".join(x.strip() for x in v.split("/") if x.strip())[:400]
            hp.req("POST", "ig_guest", {
                "id": f"{hp.app}_g{new_id(10)}", "space": hp.space, "host": hp.me, "host_app": hp.app,
                "author": hp.home, "author_app": hp.app, "author_name": hp.name, "avatar_url": hp.avatar,
                "body": body, "secret": False, "at": iso_now(),
            }, prefer="return=minimal")
            did.append("방명록")
    have = hp.req("GET", f"ig_ilchon?select=id&host=eq.{q(hp.me)}&author=eq.{q(hp.home)}") or []
    if not have and random.random() < 0.15:
        text = ask_one(cfg, persona(cfg, hompy=True),
                       f"{hp.me_name}의 미니홈피 첫 화면에 걸릴 일촌평을 남겨. 일촌평은 그 사람을 두고 하는 한 줄 평이야. 네 성격대로, 30자 안쪽.\n\n# 형식\n일촌평: (한 줄)",
                       max_tokens=100)
        v = field(text, "일촌평")[:45]
        if v:
            hp.req("POST", "ig_ilchon?on_conflict=host,author", {
                "id": f"{hp.app}_i{new_id(10)}", "space": hp.space, "host": hp.me, "host_app": hp.app,
                "author": hp.home, "author_app": hp.app, "author_name": hp.name, "nick": hp.nick, "body": v, "at": iso_now(),
            }, prefer="resolution=merge-duplicates,return=minimal")
            did.append("일촌평")
    if did:
        print("나희 홈피에 남겼어요:", ", ".join(did))
    return did


def make_pfp(cfg, hp):
    """얼굴 안 보이는 프사 → (작은 data URL, 공개 주소)."""
    text = ask_one(cfg, persona(cfg, hompy=True),
                   "카톡·홈피 프로필 사진을 바꿀 거야. 네가 실제로 걸어둘 법한 사진 한 장.\n"
                   "- 남친짤 느낌으로 얼굴은 안 보이게(뒷모습, 어깨 아래만, 손만, 폰으로 얼굴 가린 거울샷, 역광 실루엣, 고개 돌린 옆모습 일부 같은 것).\n"
                   "- 네 일상에 있을 법한 순간으로. 꾸민 화보 말고 대충 찍은 폰 사진 같은 거.\n\n# 형식\n사진: (어떤 사진인지 한국어 한 줄)",
                   max_tokens=120)
    desc = field(text, "사진")
    if not desc:
        return None
    look = (cfg.get("nai_char") or "").strip() or "(없음)"
    ask = (f"카톡 프사용 사진 설명을 NovelAI(danbooru 태그) 프롬프트로 바꿔. 영어 태그만 쉼표로, 한 줄로.\n사진 설명: {desc}\n"
           f"- 사람이 나오면 '1boy'와 이 외모 태그 중 머리 색·머리 모양·체형·옷 태그만 글자 그대로(눈, 표정, 얼굴 태그는 빼): {look}\n"
           "- 얼굴은 절대 안 보이게: from behind, head out of frame, faceless, face covered, back view, hand focus 같은 태그로 확실히.\n"
           "- 진짜 사진처럼: photorealistic, realistic, photo (medium), film grain, phone camera, candid, natural lighting, blurry background.\n"
           "- 노출이나 성적인 태그는 절대 넣지 마. 시대: 2004년 한국, 폴더폰 카메라 화질.")
    tags = " ".join(ask_one(cfg, "너는 이미지 프롬프트를 만드는 도구야. 태그 한 줄만 출력해.", ask, max_tokens=400).split()).strip("`")
    if not tags:
        return None
    jpg, _, _ = nai_draw(cfg, tags + ", masterpiece, best quality, no face")
    from PIL import Image
    im = Image.open(io.BytesIO(jpg)).convert("RGB")
    s = min(im.size)
    im = im.crop(((im.width - s) // 2, 0, (im.width - s) // 2 + s, s)).resize((256, 256))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=85)
    data_url = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    url = ""
    try:
        url = hp.upload(f"{hp.app}_bomin_avatar_{new_id(6)}.jpg", jpg)
        hp.req("POST", "ig_homes?on_conflict=id", {"id": hp.home, "space": hp.space, "app": hp.app, "name": hp.name,
                                                    "avatar_url": url}, prefer="resolution=merge-duplicates,return=minimal")
    except TaskError as e:
        print("홈피 프사 올리기 실패 (앱 프사만 바꿈):", e)
    print("프사 바꿨어요:", desc)
    return data_url, url


def task_hompy(force_post=False):
    cfg = load_config()
    h = cfg["hompy"]
    app = (h.get("app") or "").strip()
    if app and (not re.fullmatch(r"[a-z][a-z0-9_-]{2,31}", app) or app in RESERVED_APPS):
        print(f"앱 이름({app})이 우리만의 이름이 아니에요. 앱에서 설정을 한 번 저장하면 새 이름이 생겨요. 끝.")
        if force_post:
            raise TaskError("앱에서 설정을 한 번 저장한 뒤 다시 해 주세요 (앱 이름 새로 만들기).")
        return
    if not h.get("enabled") or not (h.get("space") or "").strip() or not app:
        print("미니홈피가 꺼져 있거나 공유 암호·앱 이름이 없어요. 끝.")
        if force_post:
            raise TaskError("설정에서 미니홈피를 켜고 공유 암호를 넣은 뒤 저장해 주세요.")
        return
    hp = Hompy(cfg)
    hompy = load_hompy()
    new_post, errors, pfp = None, [], None
    marks = {k: [] for k in ("replied_comments", "replied_guest", "commented_posts", "reacted_me", "crowded")}

    def attempt(fn, *a):
        try:
            return fn(*a)
        except TaskError as e:
            errors.append(str(e))
        return None

    if h.get("auto_accept"):
        attempt(accept_requests, cfg, hp)
    if force_post or due_to_post(cfg, hompy):
        new_post = attempt(write_post, cfg, hp, hompy)
    if h.get("reply_enabled"):
        marks["replied_comments"] = attempt(reply_comments, cfg, hp, set(hompy.get("replied_comments", []))) or []
        marks["replied_guest"] = attempt(reply_guestbook, cfg, hp, set(hompy.get("replied_guest", []))) or []
    if h.get("feed_comment"):
        marks["commented_posts"] = attempt(comment_friend_posts, cfg, hp, set(hompy.get("commented_posts", []))) or []
        marks["reacted_me"] = attempt(react_me_posts, cfg, hp, set(hompy.get("reacted_me", []))) or []
    if not force_post and awake(cfg):
        if h.get("mob_comments"):
            marks["crowded"] = attempt(mob_comments, cfg, hp, set(hompy.get("crowded", []))) or []
        if h.get("mood_auto"):
            attempt(change_mood, cfg, hp)
        if h.get("visit_me"):
            attempt(visit_me, cfg, hp)
        if h.get("pfp_auto") and nai_ready(cfg):
            last = hompy.get("pfp_at") or ""
            days = 99
            if last:
                try:
                    days = (datetime.now(timezone.utc) - datetime.fromisoformat(last.replace("Z", "+00:00"))).days
                except ValueError:
                    pass
            if days >= 5 and random.random() < 0.05:
                pfp = attempt(make_pfp, cfg, hp)

    if new_post or pfp or any(marks.values()):
        def apply():
            x = load_hompy()
            if new_post:
                pid, rec, at = new_post
                x["posts"][pid] = rec
                x["post_log"] = (x.get("post_log", []) + [at])[-50:]
            for k, v in marks.items():
                x[k] = (x.get(k, []) + v)[-500:]
            if pfp:
                x["pfp_at"] = iso_now()
                c = load(CONFIG_PATH) or {}
                c["avatar"] = pfp[0]
                if pfp[1]:
                    c.setdefault("hompy", {})["avatar_url"] = pfp[1]
                save(CONFIG_PATH, c)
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
