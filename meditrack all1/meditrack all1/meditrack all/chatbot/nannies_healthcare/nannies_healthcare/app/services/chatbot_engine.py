import json
import os
import re
import urllib.request
import urllib.error
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


DATA_DIR = Path(__file__).resolve().parents[1] / "data"
AR_TO_EN_HINTS = {
    "حراره": "fever",
    "حرارة": "fever",
    "سخونية": "fever",
    "شرق": "choking",
    "شرقة": "choking",
    "اختناق": "choking",
    "حروق": "burn",
    "حرق": "burn",
    "نزيف": "bleeding",
    "رعاف": "nosebleed",
    "دواء": "medication",
    "ادوية": "medication",
    "أدوية": "medication",
    "اكل": "meal",
    "وجبات": "meal",
    "تغذية": "nutrition",
    "حساسية": "allergy",
    "تشنج": "seizure",
    "صرع": "seizure",
    "اسعافات": "first aid",
    "إسعافات": "first aid",
    "طوارئ": "emergency",
    "ارتجاج": "concussion",
    "اصابة": "injury",
    "إصابة": "injury",
    "جرح": "cut",
}


@dataclass(frozen=True)
class RetrievedItem:
    dataset: str
    id: str
    question: str
    summary: str
    severity: Optional[str]
    steps: List[str]
    source: Optional[str]
    score: float


def _tokenize(text: str) -> List[str]:
    text = text.lower()
    text = re.sub(r"[^a-z0-9\u0600-\u06FF\s]+", " ", text)
    # ✅ FIX: minimum 3 chars بدل 2 عشان نتجنب false matches زي "ma" من "machine"
    parts = [p for p in text.split() if len(p) >= 3]
    expanded: List[str] = []
    for p in parts:
        expanded.append(p)
        hint = AR_TO_EN_HINTS.get(p)
        if hint:
            expanded.extend(hint.split())
    return expanded


def _is_arabic_text(text: str) -> bool:
    return bool(re.search(r"[\u0600-\u06FF]", text or ""))


def _load_dataset(filename: str) -> List[Dict[str, Any]]:
    path = DATA_DIR / filename
    if not path.exists():
        return []
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        return [{"id": k, **v} if isinstance(v, dict) else {"id": k, "data": v} for k, v in data.items()]
    return []


def _score_item(message_tokens: set, item: Dict[str, Any]) -> float:
    hay = " ".join(
        [
            str(item.get("question", "")),
            str(item.get("summary", "")),
            " ".join(item.get("keywords", []) or []),
            " ".join(item.get("steps", []) or []),
        ]
    )
    tokens = set(_tokenize(hay))
    if not tokens:
        return 0.0

    overlap = len(message_tokens & tokens)
    if overlap == 0:
        return 0.0

    # ✅ FIX: نحتاج على الأقل 3 كلمات مشتركة لـ match معقول
    if overlap < 3:
        return 0.0

    base = overlap / max(8, len(message_tokens))
    title_tokens = set(_tokenize(str(item.get("question", ""))))
    title_overlap = len(message_tokens & title_tokens)
    return base + (0.10 * title_overlap)


def _detect_intent(message: str) -> Optional[str]:
    text = message.lower()
    patterns = [
        ("choking", ["choking", "choke", "heimlich", "اختناق", "شرقة", "شرق"]),
        ("fever", ["fever", "temperature", "حرارة", "سخونية", "حمى"]),
        ("burn", ["burn", "burns", "scald", "حرق", "حروق"]),
        ("allergy", ["allergy", "anaphylaxis", "حساسية"]),
        ("seizure", ["seizure", "convulsion", "epilepsy", "تشنج", "صرع"]),
        ("head injury", ["concussion", "head injury", "ارتجاج", "اصابة الرأس", "إصابة الرأس"]),
        ("nosebleed", ["nosebleed", "رعاف", "نزيف الأنف"]),
        ("medication", ["medication", "dose", "medicine", "دواء", "جرعة", "ادوية", "أدوية"]),
        ("meal", ["meal", "diet", "nutrition", "food", "وجبة", "وجبات", "تغذية", "اكل"]),
        ("exercise", ["exercise", "activity", "رياضة", "نشاط"]),
    ]
    for intent, kws in patterns:
        if any(kw in text for kw in kws):
            return intent
    return None


def _intent_fallback_reply(intent: Optional[str], is_arabic: bool) -> Optional[str]:
    if not intent:
        return None
    if is_arabic:
        replies = {
            "choking": "لو الطفل بيشرق: تأكدي إذا يقدر يتكلم/يكح. للرضيع استخدمي الضربات الخلفية وضغطات الصدر، وللأكبر مناورة هيمليك. اتصلي بالطوارئ فورًا إذا لم تتحسن الحالة.",
            "fever": "في حالة الحرارة: قيسي الحرارة، وفري سوائل، وراقبي الأعراض المصاحبة. تواصلي مع الطبيب إذا الحرارة مستمرة أو مرتفعة جدًا.",
            "burn": "في الحروق البسيطة: ابعدي مصدر الحرارة، برّدي المكان بماء جارٍ فاتر 10-15 دقيقة، غطيه بضماد نظيف.",
            "allergy": "لو في حساسية شديدة: صعوبة تنفس/تورم/طفح سريع تعتبر طوارئ. اتصلي بالإسعاف فورًا.",
            "seizure": "أثناء التشنج: أبعدي الأشياء الخطرة، لا تثبتي الطفل، وراقبي الوقت. لو زاد عن 5 دقائق اتصلي بالطوارئ.",
            "head injury": "في إصابة الرأس: راقبي الوعي، القيء، الدوخة، الصداع الشديد. إذا الأعراض قوية يلزم تقييم طبي عاجل.",
            "nosebleed": "في رعاف الأنف: خلي الطفل جالس ومائل للأمام، واضغطي على الأنف 10 دقائق. إذا استمر أكثر من 20 دقيقة راجعي الطبيب.",
            "medication": "بالنسبة للدواء: جهزي جدول جرعات واضح، وثّقي كل جرعة، وبلّغي الأهل بأي جرعة فائتة.",
            "meal": "للتغذية: راعي الحساسية والقيود الغذائية، وقدمي وجبات متوازنة.",
            "exercise": "للنشاط البدني: اختاري نشاط مناسب لعمر الطفل، راقبي التعب/الألم.",
        }
        return replies.get(intent)

    replies = {
        "choking": "If a child is choking: check if they can cough/speak. Use back blows/chest thrusts for infants and Heimlich for older children. Call emergency services if not improving.",
        "fever": "For fever: measure temperature, keep the child hydrated, and monitor symptoms. Contact a doctor if fever is high or persistent.",
        "burn": "For minor burns: remove heat source, cool with running water for 10-15 minutes, cover with a clean dressing.",
        "allergy": "For severe allergy signs (breathing trouble, swelling, rapid rash): call emergency services immediately.",
        "seizure": "During a seizure: clear dangerous objects, do not restrain, time the seizure. Call emergency services if over 5 minutes.",
        "head injury": "For head injury: monitor consciousness, vomiting, severe headache, confusion. Seek urgent care for severe symptoms.",
        "nosebleed": "For nosebleed: seat child leaning forward, pinch nostrils for 10 minutes. Seek care if bleeding continues beyond 20 minutes.",
        "medication": "For medications: maintain a clear schedule, document each dose, notify parents about missed doses.",
        "meal": "For meals: follow dietary restrictions/allergies, provide balanced meals.",
        "exercise": "For exercise: choose age-appropriate activities, monitor fatigue/pain.",
    }
    return replies.get(intent)


def _is_generic_first_aid_query(message: str) -> bool:
    text = (message or "").lower()
    has_first_aid = ("first aid" in text) or ("اسعافات" in text) or ("إسعافات" in message)
    if not has_first_aid:
        return False
    specific_markers = [
        "choking", "choke", "heimlich", "اختناق", "شرقة", "شرق",
        "fever", "حرارة", "حمى", "سخونية",
        "burn", "حرق", "حروق",
        "nosebleed", "رعاف", "نزيف",
        "allergy", "حساسية",
        "seizure", "تشنج", "صرع",
        "concussion", "head injury", "ارتجاج",
    ]
    return not any(k in text for k in specific_markers)


def _generic_first_aid_reply(is_arabic: bool) -> str:
    if is_arabic:
        return (
            "ممتاز. في الإسعافات الأولية أقدر أساعدك في:\n"
            "- الشرقة والاختناق\n"
            "- الحروق البسيطة\n"
            "- الجروح والخدوش\n"
            "- رعاف الأنف\n"
            "- الالتواءات والشد العضلي\n\n"
            "اكتبي الحالة المحددة علشان أديكي خطوات دقيقة."
        )
    return (
        "Sure. I can help with first aid scenarios like:\n"
        "- Choking\n- Minor burns\n- Cuts and scrapes\n- Nosebleeds\n- Sprains\n\n"
        "Tell me the exact case and I will give specific steps."
    )


def retrieve_relevant(message: str, k: int = 3) -> List[RetrievedItem]:
    message_tokens = set(_tokenize(message))
    if not message_tokens:
        return []

    datasets = [
        ("chat", "chat.json"),
        ("tasks", "tasks.json"),
        ("emergency", "emergency.json"),
        ("first_aid", "first_aid.json"),
    ]

    scored: List[RetrievedItem] = []
    for dataset_name, filename in datasets:
        for item in _load_dataset(filename):
            score = _score_item(message_tokens, item)
            if score <= 0:
                continue
            scored.append(
                RetrievedItem(
                    dataset=dataset_name,
                    id=str(item.get("id", "")),
                    question=str(item.get("question", "")),
                    summary=str(item.get("summary", "")),
                    severity=item.get("severity"),
                    steps=list(item.get("steps", []) or []),
                    source=item.get("source"),
                    score=score,
                )
            )

    scored.sort(key=lambda x: x.score, reverse=True)
    return scored[:k]


def _format_context(items: List[RetrievedItem]) -> str:
    if not items:
        return ""
    lines = ["Relevant internal knowledge (use it if helpful):"]
    for it in items:
        sev = f" severity={it.severity}" if it.severity else ""
        lines.append(f"- [{it.dataset}:{it.id}]{sev} Q: {it.question}")
        if it.summary:
            lines.append(f"  Summary: {it.summary}")
        if it.steps:
            lines.append("  Steps: " + " | ".join(it.steps[:6]))
        if it.source:
            lines.append(f"  Source: {it.source}")
    return "\n".join(lines).strip()


def _openai_chat_completion(prompt: str, preferred_lang: str, context: str = "") -> str:
    api_key = os.getenv("OPENAI_API_KEY")
    print("API KEY EXISTS:", bool(api_key))

    if not api_key:
        raise RuntimeError("OPENAI_API_KEY not set")

    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    print("USING MODEL:", model)

    url = "https://api.openai.com/v1/chat/completions"

    system_content = (
        "You are a helpful healthcare assistant for nannies and caregivers. "
        "Be concise, safe, and practical. If it's an emergency, advise calling local emergency services. "
        f"Respond ONLY in {preferred_lang} and strictly match the user's language."
    )
    if context:
        system_content += f"\n\n{context}"

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_content},
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.3,
    }

    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=45) as resp:
        body = resp.read().decode("utf-8")
    parsed = json.loads(body)
    return (
        parsed.get("choices", [{}])[0]
        .get("message", {})
        .get("content", "")
        .strip()
    )


def generate_reply(message: str) -> Tuple[str, List[Dict[str, Any]]]:
    is_arabic = _is_arabic_text(message)
    lang = "Arabic" if is_arabic else "English"

    items = retrieve_relevant(message, k=4)
    intent = _detect_intent(message)
    intent_reply = _intent_fallback_reply(intent, is_arabic)
    generic_first_aid = _is_generic_first_aid_query(message)

    sources = [
        {
            "dataset": it.dataset,
            "id": it.id,
            "score": it.score,
            "source": it.source,
        }
        for it in items
    ]

    # ===============================
    # 1. Generic first aid questions
    # ===============================
    if generic_first_aid:
        return _generic_first_aid_reply(is_arabic), sources

    # ===============================
    # 2. ✅ OpenAI FIRST — default لأي سؤال
    #    الـ local DB context بيتبعت كـ hint بس
    # ===============================
    if os.getenv("OPENAI_API_KEY"):
        try:
            # لو في نتايج من الـ local DB ابعتهم كـ context للـ OpenAI
            context = _format_context(items) if items else ""
            top_score = items[0].score if items else 0
            print(f"DEBUG: sending to OpenAI (top local score={top_score:.3f})")

            reply = _openai_chat_completion(
                message,
                preferred_lang=lang,
                context=context,
            )

            if is_arabic and reply and not _is_arabic_text(reply):
                raise ValueError("OpenAI returned non-Arabic text")

            if reply:
                return reply, sources

        except Exception as e:
            print("OPENAI ERROR:", str(e))
            # ✅ لو OpenAI فشل، نرجع للـ local DB كـ backup
            if items and items[0].score >= 0.45:
                print(f"DEBUG: OpenAI failed, falling back to local DB score={items[0].score:.3f}")
                top = items[0]
                parts = []
                if top.summary:
                    parts.append(top.summary)
                if top.steps:
                    steps_title = "الخطوات" if is_arabic else "Steps"
                    parts.append(f"{steps_title}:\n" + "\n".join([f"- {s}" for s in top.steps]))
                if top.severity:
                    sev_title = "درجة الخطورة" if is_arabic else "Severity"
                    parts.append(f"{sev_title}: {top.severity}")
                if top.source:
                    src_title = "المصدر" if is_arabic else "Source"
                    parts.append(f"{src_title}: {top.source}")
                if parts:
                    return "\n\n".join(parts).strip(), sources

    # ===============================
    # 3. Intent fallback
    # ===============================
    if intent_reply:
        print("DEBUG: using intent fallback")
        return intent_reply, sources

    # ===============================
    # 4. Final fallback
    # ===============================
    if is_arabic:
        return "عذرًا، لم أتمكن من الحصول على رد في الوقت الحالي. يرجى المحاولة مجددًا.", sources

    return "Sorry, I couldn't get a response right now. Please try again.", sources