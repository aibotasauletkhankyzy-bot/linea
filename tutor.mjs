const MAX_BODY_BYTES = 2_000_000;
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

function promptParts(data) {
  if (data?.type === "question" && typeof data.question === "string" && data.question.trim() && data.question.length <= 1000) {
    return [{ text: "Дисциплина: " + String(data.discipline ?? "").slice(0, 100) + "\nВопрос: " + data.question }];
  }
  if (data?.type === "admission" && typeof data.question === "string" && data.question.trim() && data.question.length <= 500) {
    return [{ text: "Отвечай только о поступлении и только по фактам ниже. Если ответа в них нет, так и скажи. Различай минимальный порог и проходной балл на грант. Давай ссылку на источник.\nФакты:\n" + String(data.facts ?? "").slice(0, 5000) + "\nВопрос: " + data.question }];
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

export async function serveTutor(request, env, { local = false } = {}) {
  if (request.method !== "POST") return result(405, { error: "Используй POST." });
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return result(403, { error: "Открой ассистента на сайте Linea." });
  if (!local && !request.headers.get("oai-authenticated-user-id")) {
    return result(401, { error: "Чтобы обратиться к наставнику, войди через ChatGPT.", signIn: true });
  }
  if (!env.GEMINI_API_KEY) return result(503, { error: "У наставника ещё не настроен ключ Gemini." });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return result(415, { error: "Ожидается запрос в формате JSON." });
  }

  let parts;
  try {
    parts = promptParts(await readPayload(request));
  } catch (error) {
    if (error instanceof RangeError) return result(413, { error: "Фото слишком большие. Загрузи изображения меньшего размера." });
    return result(400, { error: "Проверь вопрос или формат фотографий." });
  }

  const model = encodeURIComponent(env.GEMINI_MODEL || "gemini-3.8-flash");
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [{ role: "user", parts }],
        generationConfig: { maxOutputTokens: 2500 }
      }),
      signal: AbortSignal.timeout(40_000)
    });
    if (response.status === 429) return result(429, { error: "Достигнут лимит Gemini. Попробуй позже." });
    if (!response.ok) return result(502, { error: "Gemini отклонил запрос. Проверь настройки ключа и модели." });
    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts
      ?.filter(part => !part.thought && typeof part.text === "string")
      .map(part => part.text).join("").trim();
    if (!reply) return result(502, { error: "Gemini не вернул ответ. Попробуй изменить запрос." });
    return result(200, { reply });
  } catch {
    return result(502, { error: "Gemini не ответил. Попробуй ещё раз." });
  }
}
