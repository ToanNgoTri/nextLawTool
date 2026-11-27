// Embed bge-m3 — CHỈ gọi phía server (cần key trong .env.local).
// Dùng duy nhất Cloudflare Worker law-embed (lawRNTool/embed-worker/, header
// x-key = EMBED_KEY), cùng model bge-m3 với vector đã lưu trong ragdb.chunks.
// Không dùng OpenRouter. Worker thỉnh thoảng trả "3046: Request timeout" nên
// thử lại tối đa 3 lần với lỗi mạng / 5xx.

const EMBED_URL =
  process.env.EMBED_URL || "https://law-embed.lawmachine.workers.dev/api/embed";

async function embedOnce(text) {
  const res = await fetch(EMBED_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-key": process.env.EMBED_KEY || "" },
    body: JSON.stringify({ model: "bge-m3", input: text }),
    signal: AbortSignal.timeout(15000),
  });
  const body = await res.text(); // lỗi có thể là TEXT ("error code: 1101")
  if (!res.ok) {
    const err = new Error(`Embed HTTP ${res.status}: ${body.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  const vec = JSON.parse(body)?.embeddings?.[0];
  if (!Array.isArray(vec) || !vec.length) throw new Error("Embed trả vector rỗng");
  return vec;
}

export async function embedText(text, attempts = 3) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    try {
      return await embedOnce(text);
    } catch (e) {
      lastErr = e;
      if (e.status && e.status < 500) break; // 4xx (sai key...) -> không thử lại
      if (i < attempts) await new Promise((r) => setTimeout(r, 1000 * i));
    }
  }
  throw lastErr;
}
