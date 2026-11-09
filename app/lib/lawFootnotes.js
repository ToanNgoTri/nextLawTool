// ─── Bỏ chú thích (footnote) của luatvietnam.vn ────────────────────────────────
// Văn bản hợp nhất (VBHN) có chú thích dạng:
//   - số tham chiếu trong thân bài: `p)<sup>2</sup><span id="footnote-ref-2">`
//     (có chỗ thiếu span footnote-ref, vd `…Bộ luật<sup>1</sup>`)
//   - nội dung chú thích ngay sau khối được tham chiếu, trong 1 khối riêng
//     (thường `.docitem-48`): `<p id="footnote-2"><sup>2</sup> Điểm này được …</p>`
// Cả hai đều không thuộc nội dung văn bản -> xoá khỏi DOM TRƯỚC khi đọc innerText.
//
// Số tham chiếu của chú thích N = thẻ <sup> có text "N" GẦN NHẤT ĐỨNG TRƯỚC
// <p id="footnote-N"> (theo thứ tự tài liệu). Không xoá mọi <sup> là số vì còn
// chỉ số thật như m<sup>2</sup>. Bản cheerio ở lawRNTool/functions/lib/lawFootnotes.js
// — giữ 2 bản giống nhau.

// Chạy TRONG trang (page.evaluate) — phải tự chứa.
export function removeFootnotesInPage() {
  const FOOTNOTE_ID = /^footnote-(\d+)$/;
  const body =
    document.querySelector('.the-document-body[data-role="content-body"]') ||
    document.querySelector(".the-document-body:not(.doc-summary)") ||
    document.body;
  const inNote = (el) => {
    for (let p = el.parentElement; p && p !== body; p = p.parentElement) {
      if (FOOTNOTE_ID.test(p.id || "")) return true;
    }
    return false;
  };

  const lastSup = {};
  const markers = [];
  const notes = [];
  body.querySelectorAll("sup, [id^='footnote-']").forEach((el) => {
    const m = (el.id || "").match(FOOTNOTE_ID);
    if (m) {
      notes.push(el);
      if (lastSup[m[1]]) markers.push(lastSup[m[1]]);
      delete lastSup[m[1]];
      return;
    }
    if (el.tagName !== "SUP" || inNote(el)) return;
    const n = el.textContent.trim();
    if (/^\d+$/.test(n)) lastSup[n] = el;
  });

  markers.forEach((s) => s.remove());
  body.querySelectorAll("[id^='footnote-ref-']").forEach((el) => el.remove());
  notes.forEach((p) => {
    // Khối bọc (con trực tiếp của body) chỉ chứa chú thích -> xoá cả khối.
    let block = p;
    while (block.parentElement && block.parentElement !== body) block = block.parentElement;
    const onlyNote =
      block !== p &&
      block.parentElement === body &&
      Array.from(block.querySelectorAll("p")).every((x) => x === p || p.contains(x));
    (onlyNote ? block : p).remove();
  });
  return notes.length;
}
