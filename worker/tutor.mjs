const MAX_BODY_BYTES = 2_000_000;
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 60;
const MAX_REQUESTS_PER_ADDRESS = 8;
let rateWindowEnds = 0;
let requestsThisWindow = 0;
const requestsByAddress = new Map();

function allowRequest(request) {
  const now = Date.now();
  if (now >= rateWindowEnds) {
    rateWindowEnds = now + RATE_WINDOW_MS;
    requestsThisWindow = 0;
    requestsByAddress.clear();
  }
  if (requestsThisWindow >= MAX_REQUESTS_PER_WINDOW) return false;

  const address = request.headers.get("cf-connecting-ip")?.slice(0, 64);
  if (address) {
    const requests = requestsByAddress.get(address) || 0;
    if (requests >= MAX_REQUESTS_PER_ADDRESS) return false;
    requestsByAddress.set(address, requests + 1);
  }
  requestsThisWindow++;
  return true;
}
const SYSTEM_INSTRUCTION = [
  "Ты учебный наставник Linea по рисунку, черчению, живописи и композиции.",
  "Отвечай на русском простым текстом. Объясняй, как ученик может улучшить работу самостоятельно.",
  "Для фото укажи сильные стороны, замечания по заданным критериям и 1–3 конкретных шага.",
  "Учитывай качество фото и отмечай, что по нему нельзя оценить. Не выдумывай факты о поступлении или официальные оценки."
].join(" ");

function result(status, data) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

async function readPayload(request) {
  if (!request.body || Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    throw new RangeError();
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let body = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new RangeError();
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}

function imagePart(url) {
  const match = typeof url === "string" && /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(url);
  if (!match) throw new TypeError();
  return { inlineData: { mimeType: "image/jpeg", data: match[1] } };
}

function promptParts(data, admissionFacts) {
  if (data?.type === "admission" && typeof data.question === "string" && data.question.trim() && data.question.length <= 500) {
    return [{ text: "Каталог вузов и экзаменов:\n" + admissionFacts + "\nВопрос: " + data.question }];
  }
  if (data?.type === "question" && typeof data.question === "string" && data.question.trim() && data.question.length <= 1000) {
    return [{ text: "Дисциплина: " + String(data.discipline ?? "").slice(0, 100) + "\nВопрос: " + data.question }];
  }
  if (data?.type !== "review") throw new TypeError();
  const parts = [
    { text: [
      "Разбери учебную работу. Первое фото — работа ученика. Второе фото, если приложено, — референс.",
      "Название: " + String(data.title ?? "").slice(0, 80),
      "Дисциплина: " + String(data.discipline ?? "").slice(0, 100),
      "Условие: " + String(data.condition ?? "").slice(0, 2000),
      "Критерии: " + String(data.criteria ?? "").slice(0, 1000)
    ].join("\n") },
    imagePart(data.photo)
  ];
  if (data.reference) parts.push(imagePart(data.reference));
  return parts;
}

function geminiError(status, error) {
  const reason = error?.details?.find?.(detail => typeof detail.reason === "string")?.reason;
  const message = error?.message || "";
  if (status === 402 || /billing|prepay|paid tier/i.test(message)) {
    return "В проекте Google AI Studio нужно проверить настройки оплаты Gemini.";
  }
  if (/location|country|region/i.test(message)) {
    return "Gemini API недоступен для региона, из которого хостинг отправляет запрос.";
  }
  if (status === 401 || status === 403 || reason?.startsWith("API_KEY_") || /API key/i.test(message)) {
    const code = reason && /^[A-Z_]{1,60}$/.test(reason) ? reason : status;
    return "Google не подтвердил доступ по ключу Gemini (" + code + ").";
  }
  if (status === 404) return "В проекте Google AI Studio недоступна модель Gemini для наставника.";
  if (status === 503) return "Gemini временно недоступен (HTTP 503). Попробуй позже.";
  return "Gemini отклонил запрос (HTTP " + status + ").";
}

export async function serveTutor(request, env, admissionFacts) {
  if (request.method !== "POST") return result(405, { error: "Используй POST." });
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return result(403, { error: "Открой ассистента на сайте Linea." });
  if (!env.GEMINI_API_KEY) return result(503, { error: "У наставника ещё не настроен ключ Gemini." });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return result(415, { error: "Ожидается запрос в формате JSON." });
  }

  let parts, data;
  try {
    data = await readPayload(request);
    parts = promptParts(data, admissionFacts);
  } catch (error) {
    if (error instanceof RangeError) return result(413, { error: "Фото слишком большие. Загрузи изображения меньшего размера." });
    return result(400, { error: "Проверь вопрос или формат фотографий." });
  }

  if (!allowRequest(request)) return result(429, { error: "Слишком много запросов к наставнику. Попробуй через минуту." });

  const models = env.GEMINI_MODEL
    ? [env.GEMINI_MODEL]
    : ["gemini-3.1-flash-lite", "gemini-3.8-flash"];
  const headers = { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY };
  const instruction = data.type === "admission"
    ? "Ты помощник Linea по поступлению. Отвечай на русском и только по каталогу. При отсутствии подтверждённых дат, баллов или документов скажи об этом. Различай минимальный порог и проходной балл на грант. Укажи ссылку из каталога, если она относится к вопросу."
    : SYSTEM_INSTRUCTION;
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: instruction }] },
    contents: [{ role: "user", parts }],
    generationConfig: { maxOutputTokens: 1000 }
  });
  for (const [index, model] of models.entries()) {
    const canRetry = index + 1 < models.length;
    try {
      const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/";
      const response = await fetch(endpoint + encodeURIComponent(model) + ":generateContent", {
        method: "POST", headers, body, signal: AbortSignal.timeout(canRetry ? 15_000 : 22_000)
      });
      if (canRetry && [404, 500, 502, 503, 504].includes(response.status)) continue;
      if (response.status === 429) return result(429, { error: "Достигнут лимит Gemini. Попробуй позже." });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        return result(502, { error: geminiError(response.status, data?.error) });
      }
      const reply = data?.candidates?.[0]?.content?.parts
        ?.filter(part => !part.thought && typeof part.text === "string")
        .map(part => part.text).join("").trim();
      if (!reply) return result(502, { error: "Gemini не вернул ответ. Попробуй изменить запрос." });
      return result(200, { reply });
    } catch {
      if (!canRetry) return result(502, { error: "Gemini не ответил. Попробуй ещё раз." });
    }
  }
}
