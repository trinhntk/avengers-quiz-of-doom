// ============================================================================
// NGÂN HÀNG TỪ VỰNG — WORD CODEX
// ============================================================================
// HƯỚNG DẪN CHO GIÁO VIÊN:
//
// Đây là danh sách các từ "khó" sẽ được tự động gạch chân trong lời thoại
// cốt truyện (màn giới thiệu máy thời không, lời villain mở màn/gục ngã).
// Khi học sinh bấm vào từ được gạch chân, một thẻ nhỏ hiện ra với:
//   - loại từ (pos): noun / verb / adjective / adverb...
//   - nghĩa tiếng Việt (vi)
//   - định nghĩa tiếng Anh đơn giản (en)
// Học sinh có thể bấm "Save to the Word Codex" để lưu từ đó vào sổ từ vựng
// cá nhân (lưu trong trình duyệt, xem lại bất cứ lúc nào qua nút 📖).
//
// Mỗi mục có "forms": liệt kê các biến thể của từ xuất hiện trong lời thoại
// (số nhiều, các thì khác nhau...) để trò chơi nhận diện được tất cả. Muốn
// thêm từ mới: copy một khối { ... }, đổi forms/pos/vi/en, rồi dùng đúng từ
// đó trong lời thoại ở js/battle.js (STAGE_CONFIG) hoặc màn hình máy thời
// không trong js/main.js.
// ============================================================================

export const VOCABULARY = [
  {
    forms: ["fracturing", "fracture", "fractures", "fractured"],
    pos: "verb",
    vi: "rạn nứt, chia tách",
    en: "to break or split into pieces",
  },
  {
    forms: ["ancient"],
    pos: "adjective",
    vi: "cổ xưa",
    en: "very old, from a long time ago",
  },
  {
    forms: ["rift", "rifts"],
    pos: "noun",
    vi: "khe nứt, vết rạn không gian",
    en: "a crack or split — here, a tear between two worlds",
  },
  {
    forms: ["balance"],
    pos: "noun",
    vi: "sự cân bằng",
    en: "a stable, even state between opposing forces",
  },
  {
    forms: ["bold"],
    pos: "adjective",
    vi: "táo bạo, gan dạ",
    en: "confident and willing to take risks",
  },
  {
    forms: ["untested"],
    pos: "adjective",
    vi: "chưa được thử nghiệm",
    en: "not yet tried or proven to work",
  },
  {
    forms: ["chaos"],
    pos: "noun",
    vi: "hỗn loạn",
    en: "complete disorder and confusion",
  },
  {
    forms: ["thrive", "thrives", "thriving", "thrived"],
    pos: "verb",
    vi: "phát triển mạnh, hưng thịnh",
    en: "to grow or develop very well, even in a hard situation",
  },
  {
    forms: ["obsolete"],
    pos: "adjective",
    vi: "lỗi thời",
    en: "no longer useful because something newer exists",
  },
  {
    forms: ["foolish"],
    pos: "adjective",
    vi: "ngốc nghếch, dại dột",
    en: "not sensible; showing a lack of good judgment",
  },
  {
    forms: ["inevitable"],
    pos: "adjective",
    vi: "tất yếu, không thể tránh khỏi",
    en: "certain to happen; impossible to avoid",
  },
  {
    forms: ["yield", "yields", "yielded", "yielding"],
    pos: "verb",
    vi: "chịu thua, nhượng bộ",
    en: "to give up or stop resisting",
  },
  {
    forms: ["mortal", "mortals"],
    pos: "noun",
    vi: "người phàm",
    en: "a human being, as opposed to a god or an immortal being",
  },
  {
    forms: ["ruler", "rulers"],
    pos: "noun",
    vi: "người cai trị",
    en: "a person who governs or has power over a place",
  },
  {
    forms: ["traveler", "travelers", "traveller", "travellers"],
    pos: "noun",
    vi: "lữ khách, người du hành",
    en: "a person who travels, especially through many places",
  },
  {
    forms: ["delightfully"],
    pos: "adverb",
    vi: "một cách thú vị, dễ chịu",
    en: "in a very pleasing or enjoyable way",
  },
  {
    forms: ["challenger", "challengers"],
    pos: "noun",
    vi: "người thách đấu",
    en: "someone who competes against the current leader or champion",
  },
];
