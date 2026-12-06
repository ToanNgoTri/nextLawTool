// app/lib/lawUpdating.js
//
// Văn bản luatvietnam.vn CHƯA làm xong (bản cheerio: lawRNTool functions/lib/scrape.js
// readUpdatingNotice). luatvietnam.vn đăng văn bản mới theo 2 bước, giữa chừng có 2 dạng:
//  "word"     p.notice-updating-word "LuatVietnam đang cập nhật nội dung bản Word của văn bản…"
//             — có chữ (đọc từ PDF) nhưng thân không có docitem-*, tách Điều/chữ ký/phụ
//             lục dễ sai (vd 205/2026/TT-BQP)
//  "noi-dung" "Văn bản này đang cập nhật nội dung. Mời quý khách xem nội dung văn bản
//             dưới dạng file PDF." — chưa có nội dung (vd 74/2026/TT-BNNMT)
// Push lúc này thì văn bản lên dở dang, lần quét sau lại bị bỏ qua vì đã có
// -> once/page.js và all/page.js cảnh báo, hỏi lại trước khi push.

// Chạy TRONG trang (page.evaluate) — phải tự chứa. Gọi TRƯỚC khi đọc nội dung:
// đọc xong thì XOÁ câu thông báo để nó không lọt vào content.
// Trả về { kieu: "word" | "noi-dung", thongBao } hoặc null (văn bản đã hoàn chỉnh).
export function readUpdatingNoticeInPage() {
  const word = document.querySelector(".the-document-body .notice-updating-word");
  if (word) {
    const thongBao = (word.innerText || "").replace(/\s+/g, " ").trim();
    word.remove();
    return { kieu: "word", thongBao };
  }
  let thongBao = "";
  document.querySelectorAll(".the-document-body p, .the-document-body div").forEach((el) => {
    if (el.querySelector("p, div")) return; // chỉ thẻ lá chứa câu
    const t = (el.innerText || "").replace(/\s+/g, " ").trim();
    if (/đang cập nhật nội dung/iu.test(t) && t.length < 300) {
      thongBao = thongBao || t;
      el.remove();
    }
  });
  return thongBao ? { kieu: "noi-dung", thongBao } : null;
}

// Câu cảnh báo cho người dùng.
export function moTaDangCapNhat(d) {
  if (!d) return "";
  return d.kieu === "noi-dung"
    ? "Văn bản CHƯA có nội dung — luatvietnam.vn đang cập nhật (mới có bản PDF)."
    : "Văn bản CHƯA hoàn thành — luatvietnam.vn đang cập nhật nội dung bản Word, cấu trúc Điều/chữ ký/phụ lục có thể sai.";
}

// Hỏi lại trước khi push (trình duyệt). true = vẫn push.
export function xacNhanPushDangCapNhat(d) {
  if (!d) return true;
  return confirm(
    `${moTaDangCapNhat(d)}\n\n“${d.thongBao}”\n\n` +
      "KHÔNG nên push: đợi luatvietnam.vn cập nhật xong rồi lấy lại. " +
      "Push bây giờ văn bản lên dở dang và lần quét sau sẽ bị bỏ qua vì đã có.\n\nVẫn push?",
  );
}
