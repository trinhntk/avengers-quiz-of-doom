# Avengers: Quiz of Doom

Game nhập vai 3D chạy ngay trên trình duyệt, giúp học sinh vừa luyện tiếng Anh
vừa ôn lại các sự kiện trong loạt phim Avengers. Cốt truyện: Doctor Doom đánh
cắp một cỗ máy cổ xưa và xé rách không-thời-gian — nhóm Avengers chế tạo một
"cỗ máy xuyên chiều" (Chrono-Rift Machine) để đuổi theo hắn qua từng vũ trụ
song song. Chọn một anh hùng, xuyên qua từng khe nứt không gian (rift) để
đánh bại villain trấn giữ, bằng cách trả lời đúng câu hỏi trắc nghiệm A/B/C/D,
và đối đầu với boss cuối **Doctor Doom**.

Toàn bộ nhân vật là **thiết kế 3D gốc** (dựng từ khối hình học Three.js, dáng
"silhouette" tối màu + viền/mắt phát sáng theo màu riêng, có hiệu ứng bloom
điện ảnh), không sao chép logo, trang phục hay khuôn mặt chính thức của
Marvel. Âm thanh được tạo bằng Web Audio API, không dùng file nhạc/ảnh bên
ngoài.

**Word Codex** — từ khó trong lời thoại cốt truyện được gạch chân; bấm vào
để xem nghĩa tiếng Việt + định nghĩa tiếng Anh, và có thể lưu lại vào sổ từ
vựng cá nhân (📖, mở được từ màn chọn nhân vật hoặc trong lúc chơi), lưu qua
các lần chơi sau.

## 1. Cách mở game

Game dùng ES Modules (`<script type="module">`) để tải Three.js, nên **hầu hết
trình duyệt (đặc biệt là Chrome) sẽ chặn nếu bạn mở file `index.html` bằng
cách double-click trực tiếp** (lỗi CORS với giao thức `file://`). Bạn cần một
server tĩnh rất đơn giản — không cần cài đặt phức tạp, chọn 1 trong 3 cách sau:

### Cách A — Dùng Node.js (nếu máy đã cài Node)

Mở terminal tại thư mục `avengers-quiz/`, chạy:

```bash
node serve.js
```

Sau đó mở trình duyệt vào địa chỉ: `http://localhost:5173`

### Cách B — Dùng Python (nếu máy đã cài Python)

```bash
python -m http.server 5500
```

Rồi mở `http://localhost:5500`

### Cách C — Dùng extension "Live Server" trong VS Code

Mở thư mục `avengers-quiz/` bằng VS Code, cài extension **Live Server**, bấm
"Go Live" ở góc dưới bên phải. Trình duyệt sẽ tự mở game.

> Mẹo: khi chiếu lên máy chiếu trong lớp, bấm nút ⛶ (toàn màn hình) ở góc HUD
> để game chiếm trọn màn hình.

## 2. Cách chơi

1. Chọn 1 trong 6 anh hùng, nhập tên học sinh, bấm **Start Battle!**
2. Đọc lời thoại mở màn của villain, bấm **Begin Battle!**
3. Trả lời câu hỏi bằng cách **bấm chuột / chạm vào màn hình**, hoặc dùng
   **phím A/B/C/D** hoặc **phím số 1/2/3/4**.
4. Trả lời đúng → anh hùng tung chiêu, villain mất máu. Trả lời đúng liên
   tiếp sẽ tạo **combo** (tăng sát thương).
5. Trả lời sai → mất 1 trong 3 trái tim, màn hình rung, hiện đáp án đúng kèm
   giải thích ngắn, bấm **Next** để tiếp tục.
6. Mất hết 3 tim → màn hình "Try Again!", bấm **Retry Battle** để đánh lại
   đúng màn đó (không bị quay về từ đầu).
7. Đánh gục villain → màn hình "Victory!" kèm số sao (3 sao nếu không mất
   tim, 2 sao nếu mất 1, 1 sao nếu mất 2).
8. Ở màn cuối (**Doctor Doom**), khi máu boss còn ≤ 50%, Doom "nổi giận":
   nhạc nhanh hơn, áo choàng phát sáng xanh lá, và mỗi câu hỏi có **đồng hồ
   đếm ngược 20 giây** — hết giờ coi như trả lời sai.
9. Đánh gục Doom → màn hình kết thúc hoành tráng với pháo hoa hạt, hiển thị
   tên học sinh, hero đã chọn, điểm số, số câu đúng/sai, tổng sao và thời
   gian chơi.

Điểm cao nhất được lưu tự động vào trình duyệt (localStorage) để tham khảo ở
lần chơi sau.

## 3. Chế độ giáo viên (demo nhanh trên lớp)

Ở màn hình chọn nhân vật, bấm phím **T** để mở bảng "Teacher Mode", cho phép
nhảy thẳng tới bất kỳ màn nào (Loki / Red Skull / Ultron / Thanos / Doctor
Doom) mà không cần đánh tuần tự — rất tiện để demo nhanh một màn cụ thể
trước lớp.

## 4. Cách thêm / sửa câu hỏi

Mở file **`data/questions.js`** bằng bất kỳ trình soạn thảo văn bản nào
(Notepad, VS Code...). File này có hướng dẫn chi tiết bằng tiếng Việt ở đầu
file. Tóm tắt:

- Mỗi màn (`stage1`, `stage2`, `stage3`, `stage4`, `boss`) là một danh sách
  câu hỏi.
- Mỗi câu hỏi có dạng:

  ```js
  {
    q: "Nội dung câu hỏi...",
    options: ["đáp án A", "đáp án B", "đáp án C", "đáp án D"],
    answer: 1,            // 0 = A, 1 = B, 2 = C, 3 = D — vị trí đáp án ĐÚNG
    explain: "Giải thích ngắn bằng tiếng Anh."
  }
  ```

- Muốn **thêm câu hỏi**: copy một khối `{ ... }` rồi sửa nội dung, nhớ có dấu
  phẩy `,` giữa các câu.
- Muốn **sửa câu hỏi**: sửa trực tiếp chữ, nhớ chỉnh lại số `answer` nếu đổi
  vị trí đáp án đúng.
- Thứ tự 4 đáp án không quan trọng — trò chơi tự trộn ngẫu nhiên mỗi lần hỏi.
- Nên có **ít nhất gấp đôi** số câu so với số câu cần đúng để thắng màn đó
  (xem biến `correctNeeded` trong `js/characters.js`, phần `VILLAINS`), để
  học sinh chơi lại không bị lặp y nguyên câu cũ.

Sau khi sửa file, chỉ cần tải lại trang (F5) là thấy câu hỏi mới ngay, không
cần cài đặt gì thêm.

### Thêm / sửa từ vựng cho Word Codex

Mở file **`data/vocabulary.js`** — cũng có hướng dẫn tiếng Việt ở đầu file.
Mỗi từ có dạng:

```js
{
  forms: ["rift", "rifts"],   // các biến thể của từ xuất hiện trong lời thoại
  pos: "noun",                  // loại từ
  vi: "khe nứt...",             // nghĩa tiếng Việt
  en: "a crack or split...",    // định nghĩa tiếng Anh
}
```

Trò chơi sẽ **tự động gạch chân** bất kỳ từ nào trong `forms` khi nó xuất hiện
trong lời thoại cốt truyện (màn máy thời không, lời villain mở màn/gục ngã ở
`js/battle.js`, phần `STAGE_CONFIG` và `TIME_MACHINE_INTRO`) — không cần đánh
dấu gì thêm trong câu, chỉ cần dùng đúng từ đó khi viết lời thoại.

## 5. Cách chia sẻ cho học sinh

Vì game không cần backend/database, bạn có thể đưa lên internet miễn phí:

### Netlify Drop (dễ nhất, không cần tài khoản GitHub)

1. Vào trang **https://app.netlify.com/drop**
2. Kéo thả cả thư mục `avengers-quiz` vào trang đó.
3. Netlify trả về ngay một đường link (vd: `https://ten-ngau-nhien.netlify.app`)
   — gửi link này cho học sinh là chơi được trên điện thoại/máy tính, không
   cần cài gì.

### GitHub Pages

1. Tạo một repository mới trên GitHub, tải toàn bộ nội dung thư mục
   `avengers-quiz` lên (đổi tên thư mục gốc repo tuỳ ý, miễn `index.html`
   nằm ở thư mục gốc repo).
2. Vào **Settings → Pages**, chọn nhánh `main` và thư mục `/root`, Save.
3. Sau khoảng 1 phút, GitHub cung cấp link dạng
   `https://ten-ban.github.io/ten-repo/`.

## 6. Cấu trúc thư mục

```
avengers-quiz/
├── index.html        Khung HTML + toàn bộ overlay giao diện
├── style.css         Toàn bộ giao diện (HUD, menu, responsive)
├── serve.js          Server tĩnh tiện ích (tuỳ chọn, cần Node.js)
├── js/
│   ├── main.js        Khởi tạo scene Three.js, vòng lặp game, camera
│   ├── characters.js  Dựng model 3D hero/villain, animation
│   ├── battle.js       Logic trận đấu: HP, combo, tim, chuyển màn
│   ├── effects.js      Hiệu ứng chiêu thức, hạt, rung màn hình
│   ├── ui.js            HUD, bảng câu hỏi, các màn hình menu
│   ├── audio.js         Âm thanh (Web Audio API)
│   └── vocab.js         Nhận diện từ vựng, tooltip, sổ Word Codex
└── data/
    ├── questions.js    Ngân hàng câu hỏi — giáo viên tự sửa ở đây
    └── vocabulary.js   Ngân hàng từ vựng cho Word Codex — giáo viên tự sửa
```

## 7. Yêu cầu hệ thống

- Trình duyệt hiện đại có hỗ trợ WebGL (Chrome, Edge, Firefox, Safari bản
  mới). Không cần cài đặt gì thêm ngoài một server tĩnh (mục 1).
- Chạy tốt trên laptop phổ thông, máy chiếu, và cả điện thoại/máy tính bảng
  (giao diện tự responsive).
