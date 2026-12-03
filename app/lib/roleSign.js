// Chức vụ người ký (lawInfo.roleSign: mảng, cùng thứ tự với nameSign) <-> ô sửa
// tay trước khi push. Mỗi dòng = chức vụ 1 người ký (không tách bằng dấu phẩy vì
// chức vụ có thể chứa phẩy, vd "Bộ trưởng Bộ Văn hóa, Thể thao và Du lịch").

export function roleSignToText(roleSign) {
  if (Array.isArray(roleSign)) return roleSign.join("\n");
  return roleSign ? String(roleSign) : "";
}

export function textToRoleSign(text) {
  const t = String(text || "");
  if (!t.trim()) return [];
  return t.replace(/\s+$/, "").split("\n").map((s) => s.trim());
}
