import { NextResponse } from "next/server";
import { embedText } from "../../lib/embed";

// POST { text } -> { embedding: number[] }. Trang /ask gọi route này để key
// embed nằm phía server thay vì trình duyệt gọi thẳng Ollama/Worker.
export async function POST(req) {
  try {
    const { text } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Thiếu text" }, { status: 400 });
    }
    const embedding = await embedText(text);
    return NextResponse.json({ embedding });
  } catch (e) {
    console.error("embedtext lỗi:", e?.message);
    return NextResponse.json({ error: e?.message || "Embed lỗi" }, { status: 502 });
  }
}
