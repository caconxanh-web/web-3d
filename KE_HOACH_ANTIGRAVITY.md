# Kế hoạch xây dựng: "Tế bào 3D từ bản vẽ" (KHTN 6)

Tài liệu này là đặc tả để giao cho một AI lập trình (Google Antigravity hoặc tương tự) xây sản phẩm. Đọc hết trước khi viết code. Làm lần lượt theo các mốc ở mục 11, xong mốc nào thì chạy kiểm tra của mốc đó rồi mới sang mốc sau.

Điểm xuất phát: `prototype/index.html` là bản mẫu đã chạy được (mô hình vi khuẩn 3D bằng Three.js r128, bấm chọn bộ phận, đố vui, phân tích bản vẽ bằng AI). Hãy **tái sử dụng hình học, dữ liệu nội dung và giao diện** của bản mẫu, nhưng tách thành dự án có cấu trúc như mô tả dưới đây. Bản mẫu gọi AI qua `claude.use("sample")` của môi trường Artifact; trong dự án thật, thay bằng gọi API qua máy chủ riêng (mục 8).

---

## 1. Mục tiêu và phạm vi

**Mục tiêu:** Website giúp học sinh lớp 6 học về tế bào bằng mô hình 3D tương tác, và biến bản vẽ tay của chính học sinh thành mô hình 3D kèm nhận xét của AI. Sản phẩm dùng trên lớp và dự thi "Giải thưởng Tiên phong Ứng dụng AI trong Giáo dục Việt Nam" (hạn nộp dự kiến khoảng 25/10/2027).

**Trong MVP:**
- 3 loại tế bào: vi khuẩn, tế bào động vật, tế bào thực vật.
- Trình xem 3D: xoay, phóng to, cắt lát, nhãn trên mô hình, bấm chọn bộ phận.
- Bảng thông tin từng bộ phận: kiến thức chuẩn theo SGK, mức độ (thành phần chính / có ở một số / mở rộng).
- Chụp hoặc tải ảnh bản vẽ → AI nhận diện loại tế bào, bộ phận, vị trí, chú thích → dựng mô hình 3D theo bố cục bản vẽ → nhận xét đúng, thiếu, sai.
- Đố vui bấm vào bộ phận.
- Hỏi đáp với trợ lý AI theo bộ phận đang chọn.
- Tải về: ảnh PNG, file 3D `.glb`, bản HTML dùng không cần mạng.
- Giao diện tiếng Việt, chạy trên điện thoại, máy tính, máy chiếu.

**Ngoài MVP (giai đoạn sau):** tài khoản, lưu điểm lên máy chủ, triển lãm lớp có cơ sở dữ liệu, các chủ đề lớp 7–9.

---

## 2. Người dùng và luồng chính

- **Học sinh:** mở link → chọn loại tế bào → khám phá mô hình mẫu → chụp bản vẽ của mình → xem mô hình 3D của mình và nhận xét → sửa bản vẽ nếu thiếu → làm đố vui.
- **Giáo viên:** trình chiếu mô hình mẫu, cho cả lớp chụp bản vẽ, xem các mô hình học sinh tạo (MVP: trên máy học sinh; giai đoạn sau: trang triển lãm), tải ảnh và video làm minh chứng.

---

## 3. Công nghệ

| Phần | Lựa chọn | Ghi chú |
| --- | --- | --- |
| Giao diện | Vite + TypeScript, không framework (hoặc Svelte nếu muốn) | Giữ nhẹ để chạy tốt trên máy yếu |
| 3D | `three` (bản npm mới nhất, khoá phiên bản), `OrbitControls`, `GLTFExporter` | Chuyển code r128 trong bản mẫu sang ES module |
| Kiểm tra dữ liệu | `zod` | Kiểm tra JSON nội dung và JSON trả về từ AI |
| Máy chủ | Hàm serverless (Vercel Functions hoặc Netlify Functions), Node 20+, TypeScript | Chỉ để giữ khoá API và gọi Claude |
| AI | `@anthropic-ai/sdk`, model mặc định `claude-opus-5-5` (cấu hình qua biến môi trường `MODEL`) | Ảnh + structured outputs |
| Kiểm thử | Vitest (đơn vị), Playwright (đầu cuối) | |
| Bản offline | `vite-plugin-singlefile` | Gộp thành 1 file HTML |
| Triển khai | Vercel (gói miễn phí) | Đặt `ANTHROPIC_API_KEY` trong cài đặt dự án, không đưa vào code |

---

## 4. Cấu trúc thư mục

```
te-bao-3d/
  index.html
  package.json
  vite.config.ts
  .env.example              # ANTHROPIC_API_KEY=, MODEL=claude-opus-5-5, DAILY_LIMIT=30
  src/
    main.ts                 # khởi động, định tuyến theo #vi-khuan, #dong-vat, #thuc-vat
    ui/                     # panel, tabs, chips, đố vui, hỏi AI, tải về
    three/
      viewer.ts             # renderer, camera, controls, resize, vòng lặp
      labels.ts             # nhãn HTML gắn theo điểm neo 3D
      picking.ts            # raycast, bỏ qua bộ phận đang ẩn
      cutaway.ts            # cắt lát (LatheGeometry phiLength hoặc clipping plane)
      library/              # mỗi bộ phận một hàm dựng: (params) => THREE.Object3D
        capsule.ts sphere-cell.ts box-cell.ts nucleus.ts plasmid.ts ribosomes.ts
        flagellum.ts pili.ts mitochondria.ts chloroplast.ts vacuole.ts er.ts golgi.ts ...
      assemble.ts           # dựng tế bào từ danh sách bộ phận (mẫu hoặc từ bản vẽ)
      export.ts             # PNG, GLB
    content/
      schema.ts             # zod schema cho nội dung
      vi-khuan.json  dong-vat.json  thuc-vat.json
    ai/
      client.ts             # gọi /api/analyze-drawing, /api/ask
      drawing-schema.ts     # zod schema cho kết quả phân tích bản vẽ
      image.ts              # thu nhỏ ảnh trên trình duyệt
  api/
    analyze-drawing.ts
    ask.ts
    _lib/claude.ts _lib/rate-limit.ts _lib/prompts.ts
  tests/
    unit/  e2e/  drawings/   # ảnh bản vẽ thật để đo độ chính xác
  prototype/index.html      # bản mẫu gốc, chỉ để tham khảo
```

---

## 5. Dữ liệu nội dung (giáo viên sửa được, không cần sửa code)

Mỗi loại tế bào là một file JSON:

```json
{
  "id": "vi-khuan",
  "ten": "Vi khuẩn",
  "loai_nhan": "nhan_so",
  "hinh_dang": "capsule",
  "gioi_thieu": "Vi khuẩn là tế bào nhân sơ: vật chất di truyền nằm ở vùng nhân, không có màng nhân.",
  "bo_phan": [
    {
      "key": "thanh",
      "ten": "Thành tế bào",
      "ten_khac": ["vách tế bào"],
      "nhom": "chinh",
      "chuan": "Nằm ngoài màng sinh chất, giữ hình dạng ổn định, bảo vệ tế bào.",
      "mau": "#8d949b",
      "model": { "type": "shell", "r": 1.1 },
      "neo": [-2.9, 0.85, 0]
    }
  ],
  "do_vui": [{ "hoi": "Bộ phận nào giúp vi khuẩn di chuyển?", "dap_an": "roi" }]
}
```

`nhom`: `chinh` (thành phần chính theo SGK), `mot_so` (chỉ có ở một số tế bào), `mo_rong` (vượt SGK lớp 6).

**Danh sách key bắt buộc:**

- **Vi khuẩn** (lấy nguyên nội dung từ bản mẫu): `vo` vỏ nhầy, `thanh` thành tế bào, `mang` màng sinh chất, `tbc` tế bào chất, `nhan` vùng nhân, `plasmid`, `ribosome`, `hat` hạt dự trữ, `trunggian` thể trung gian, `roi` roi (tiên mao), `long` lông (lông mao).
- **Tế bào động vật:** `mang`, `tbc`, `nhan` nhân (có màng nhân), `nhancon` nhân con, `tithe` ti thể, `ribosome`, `luoinoichat` lưới nội chất, `golgi` bộ máy Golgi, `lysosome` tiêu thể, `khongbao_nho` không bào nhỏ, `trungthe` trung thể.
- **Tế bào thực vật:** `thanh` thành tế bào (cellulose), `mang`, `tbc`, `nhan`, `nhancon`, `lucla` lục lạp, `khongbao` không bào trung tâm, `tithe`, `ribosome`, `luoinoichat`, `golgi`.

Nội dung `chuan` do AI soạn nháp, **giáo viên duyệt theo SGK** trước khi phát hành. Mỗi file phải qua kiểm tra zod khi build.

---

## 6. Thư viện bào quan 3D

- Mỗi bộ phận là một hàm dựng thủ tục (không cần file mô hình ngoài), nhận `params` từ JSON, trả về `Object3D` có `userData.key`.
- Vỏ ngoài (thành, màng, tế bào chất, vỏ nhầy) là lớp trong suốt, hỗ trợ cắt lát để nhìn bên trong. Bản mẫu dùng `LatheGeometry` với `phiLength = 1.5π` cho hình que; tế bào động vật dùng `SphereGeometry` có `phiLength`; thực vật dùng hộp bo góc + clipping plane hướng về camera.
- Trạng thái mỗi bộ phận: `binh_thuong`, `dang_chon` (phát sáng nhẹ, emissive), `mo` (opacity 0.07, dùng cho bộ phận học sinh chưa vẽ).
- Hiệu năng: tổng ≤ 60.000 tam giác, ribosome và lông dùng `InstancedMesh`, ≥ 30 khung hình/giây trên điện thoại tầm trung.
- Nhãn: thẻ HTML định vị bằng `vector.project(camera)`, ẩn khi ở sau camera, bấm vào nhãn = chọn bộ phận.

---

## 7. Tính năng chi tiết

### 7.1 Trình xem 3D
Như bản mẫu: nút Cắt lát, Hiện nhãn, Tự xoay (tắt khi `prefers-reduced-motion`), Đặt lại góc nhìn. Phân biệt kéo và bấm (di chuyển < 6px mới tính là bấm).

### 7.2 Bảng thông tin
Tên, nhãn mức độ, kiến thức chuẩn. Nếu mô hình dựng từ bản vẽ: thêm "Học sinh ghi:" là chú thích AI đọc được, và đánh dấu bộ phận chưa vẽ.

### 7.3 Từ bản vẽ đến 3D (tính năng chính)

**Luồng:**
1. Học sinh bấm "Chụp bản vẽ" (`<input type="file" accept="image/*" capture="environment">`).
2. Trình duyệt thu nhỏ ảnh: cạnh dài ≤ 1568px, JPEG chất lượng 0.85 (xem `shrink()` trong bản mẫu).
3. Gửi `POST /api/analyze-drawing` (multipart hoặc base64 JSON).
4. Máy chủ gọi Claude với ảnh, lời nhắc và **structured outputs** theo schema dưới đây.
5. Trình duyệt kiểm tra kết quả bằng zod. Nếu sai định dạng: báo "Chưa phân tích được, thử ảnh rõ hơn".
6. **Bước xác nhận:** hiện danh sách bộ phận AI nhận ra, học sinh có thể bỏ chọn hoặc thêm trước khi dựng (tránh AI nhận nhầm).
7. Dựng mô hình: bộ phận có trong bản vẽ hiện bình thường, đặt theo vị trí tương đối; bộ phận thiếu hiện mờ.
8. Hiện nhận xét: điểm tốt, góp ý, bộ phận thiếu, chú thích sai.

**Schema kết quả (zod, cũng dùng làm JSON schema cho structured outputs):**

```ts
const Part = z.object({
  key: z.string(),                       // phải thuộc danh sách key của loại tế bào
  vi_tri: z.object({ x: z.number(), y: z.number() }), // tâm bộ phận, 0..1 trong khung bao của tế bào trên ảnh
  kich_thuoc: z.number(),                // 0..1, tỉ lệ so với chiều dài tế bào
  hs_ghi: z.string(),                    // chú thích học sinh viết, "" nếu không có
  chu_thich_dung: z.boolean()            // chú thích chức năng có đúng không
});
const DrawingResult = z.object({
  loai: z.enum(["vi_khuan", "dong_vat", "thuc_vat", "khac"]),
  hinh_dang: z.enum(["que", "tron", "bau_duc", "goc_canh", "khac"]),
  huong: z.number(),                     // góc trục dài của tế bào trên ảnh, độ
  bo_phan: z.array(Part),
  thieu: z.array(z.string()),            // key thành phần chính còn thiếu
  sai: z.array(z.object({ key: z.string(), ly_do: z.string() })), // ví dụ lục lạp trong tế bào động vật
  tot: z.array(z.string()),              // 2–4 ý
  gop_y: z.array(z.string())             // 2–3 ý
});
```

**Lời nhắc (đặt trong `api/_lib/prompts.ts`, gửi kèm danh sách key và tên tiếng Việt của cả 3 loại tế bào lấy từ file JSON):**

> Bạn là giáo viên Khoa học tự nhiên lớp 6 (chương trình GDPT 2018) chấm bản vẽ tay của học sinh về một tế bào. Xác định loại tế bào, hình dạng, các bộ phận được vẽ hoặc chú thích (chỉ dùng key trong danh sách), vị trí tâm và kích thước tương đối của từng bộ phận trong khung bao của tế bào, và chép lại ngắn gọn chú thích học sinh viết. So với kiến thức SGK: nêu thành phần chính còn thiếu, bộ phận đặt sai loại tế bào, chú thích sai. Viết nhận xét tiếng Việt thân thiện, ngắn, phù hợp học sinh 11–12 tuổi; khen cụ thể trước, góp ý sau. Không nhắc tên học sinh. Nếu ảnh không phải bản vẽ tế bào, trả `loai: "khac"` và danh sách rỗng.

**Gọi API (TypeScript, phía máy chủ):**

```ts
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
const client = new Anthropic(); // đọc ANTHROPIC_API_KEY
const res = await client.messages.parse({
  model: process.env.MODEL ?? "claude-opus-5-5",
  max_tokens: 4000,
  output_config: { format: zodOutputFormat(DrawingResult), effort: "low" },
  messages: [{ role: "user", content: [
    { type: "image", source: { type: "base64", media_type: "image/jpeg", data: b64 } },
    { type: "text", text: prompt }
  ]}]
});
if (res.stop_reason === "refusal" || !res.parsed_output) { /* trả lỗi thân thiện */ }
```

Kiểm tra lại cú pháp với tài liệu SDK hiện hành trước khi dùng.

**Ánh xạ vị trí bản vẽ sang 3D (`assemble.ts`):**
- Xoay toạ độ (x, y) ngược góc `huong` để trục dài nằm ngang.
- Ánh xạ x ∈ [0,1] → [-L/2, L/2] theo trục dài, y ∈ [0,1] → [r, -r]; z = 0 (hoặc lệch nhẹ ngẫu nhiên có seed để tự nhiên).
- Kẹp mọi bào quan nằm trong vỏ (khoảng cách tới trục ≤ 0.85r). Bộ phận dạng vỏ (thành, màng...) và roi, lông dùng hình mặc định nhưng roi đặt ở đầu gần vị trí học sinh vẽ.
- `kich_thuoc` chỉ dùng để chỉnh trong khoảng 0.6–1.6 lần kích thước mặc định, để mô hình vẫn hợp lý.
- `hinh_dang` chọn khung: que → capsule, tròn/bầu dục → sphere/ellipsoid, góc cạnh → hộp bo góc.

### 7.4 Đố vui
Lấy câu hỏi từ JSON, chọn ngẫu nhiên không lặp, bấm vào mô hình hoặc danh sách để trả lời, hiện đúng sai và điểm.

### 7.5 Hỏi AI
`POST /api/ask` với `{ cell, selectedKey, question }`. Máy chủ ghép lời nhắc: trợ lý KHTN lớp 6, ngữ cảnh loại tế bào và bộ phận đang chọn, trả lời ≤ 120 từ, đúng khoa học, văn bản thường, kéo về bài học nếu câu hỏi lạc đề. Trả về dạng stream (Server-Sent Events) để chữ hiện dần. Dưới khung trả lời luôn ghi "AI có thể nhầm, hãy hỏi lại thầy cô".

### 7.6 Tải về
- **PNG:** renderer tạo với `preserveDrawingBuffer: true`, vẽ lên canvas có nền, `toBlob`.
- **GLB:** `GLTFExporter` với `binary: true`, chỉ xuất bộ phận đang hiện.
- **HTML offline:** lệnh `npm run build:offline` dùng `vite-plugin-singlefile`, tắt các nút AI khi không có mạng. Đặt file này trong `public/` để có nút tải.

---

## 8. Máy chủ (API)

| Endpoint | Vào | Ra | Giới hạn |
| --- | --- | --- | --- |
| `POST /api/analyze-drawing` | ảnh JPEG ≤ 5 MB | `DrawingResult` | 30 lần/ngày/IP (biến `DAILY_LIMIT`) |
| `POST /api/ask` | `{cell, selectedKey, question}` câu hỏi ≤ 500 ký tự | stream văn bản | 60 lần/ngày/IP |

- Khoá API chỉ nằm ở biến môi trường máy chủ. Không bao giờ gửi khoá xuống trình duyệt.
- Không lưu ảnh. Không ghi log nội dung ảnh hay câu hỏi, chỉ ghi số lượt và lỗi.
- Bắt lỗi theo loại: quá giới hạn (429) → "AI đang bận, thử lại sau"; `stop_reason: "refusal"` → "Chưa trả lời được câu này"; lỗi khác → thông báo chung.
- Giới hạn lượt: MVP dùng bộ nhớ tạm hoặc Vercel KV; ghi rõ trong README.

**Chi phí ước tính:** mỗi lần phân tích bản vẽ khoảng 2.000 token vào và 1.000 token ra, tức khoảng 0,03 USD với `claude-opus-5-5` (4 USD/20 USD cho 1 triệu token vào/ra). Một lớp 40 học sinh, mỗi em 2 lần: khoảng 2,5 USD. Có thể đổi `MODEL` sang model rẻ hơn nếu giáo viên muốn, sau khi đo lại độ chính xác (mục 10).

---

## 9. Quyền riêng tư và an toàn cho học sinh

- Hướng dẫn trên màn hình: che tên học sinh trước khi chụp.
- Không yêu cầu đăng nhập, không thu thập tên, email, khuôn mặt.
- Lời nhắc giới hạn chủ đề Sinh học; không trả lời nội dung không phù hợp lứa tuổi.
- Nhận xét của AI luôn kèm câu "AI có thể nhầm, thầy cô sẽ xem lại".

---

## 10. Kiểm thử

- **Đơn vị (Vitest):** zod schema của 3 file nội dung; `assemble.ts` (ánh xạ toạ độ, kẹp trong vỏ, key lạ bị bỏ qua); thu nhỏ ảnh.
- **Đầu cuối (Playwright):** mở từng loại tế bào, bấm 3 bộ phận, bật tắt cắt lát, làm 3 câu đố, tải PNG. Giả lập `/api/*` bằng dữ liệu mẫu.
- **Độ chính xác AI:** thư mục `tests/drawings/` chứa ít nhất 20 ảnh bản vẽ thật (đã che tên) kèm file đáp án `*.json` do giáo viên ghi. Script `npm run eval:drawings` gọi API thật, báo tỉ lệ nhận đúng bộ phận. Mục tiêu: ≥ 85% bộ phận nhận đúng, ≥ 95% nhận đúng loại tế bào. Ảnh mẫu đầu tiên: `samples/vi-khuan-hs-01.jpg`.
- **Thiết bị:** thử trên Chrome Android, Safari iPhone, Chrome máy tính, máy chiếu 1024×768.

---

## 11. Các mốc và tiêu chí hoàn thành

| Mốc | Việc | Hoàn thành khi |
| --- | --- | --- |
| M0 | Khởi tạo dự án Vite + TS, Three.js npm, cấu trúc thư mục, ESLint, Vitest, Playwright | `npm run dev` chạy, `npm test` xanh |
| M1 | Chuyển bản mẫu vi khuẩn sang dự án: viewer, labels, picking, cutaway, nội dung `vi-khuan.json` | Mô hình vi khuẩn giống bản mẫu, bấm được 11 bộ phận, test đầu cuối xanh |
| M2 | Thêm tế bào động vật và thực vật (thư viện bào quan, 2 file JSON) | 3 loại tế bào chuyển qua lại bằng `#vi-khuan` `#dong-vat` `#thuc-vat`; ≥ 30 fps trên điện thoại |
| M3 | Máy chủ `/api/ask` + giao diện hỏi AI có stream | Trả lời tiếng Việt trong < 5 giây bắt đầu hiện chữ; khoá API không có trong bundle (kiểm bằng tìm chuỗi) |
| M4 | `/api/analyze-drawing` + bước xác nhận + `assemble.ts` + nhận xét | Ảnh `samples/vi-khuan-hs-01.jpg` dựng ra mô hình có ≥ 10/11 bộ phận đúng vị trí tương đối |
| M5 | Đố vui, tải về PNG/GLB, bản HTML offline | File GLB mở được trên https://gltf-viewer.donmccurdy.com; HTML offline chạy khi tắt mạng |
| M6 | Bộ 20 ảnh thật, script đo độ chính xác, chỉnh lời nhắc | Đạt mục tiêu ở mục 10 |
| M7 | Triển khai Vercel, README hướng dẫn giáo viên | Có link công khai, giáo viên làm theo README tự đổi nội dung JSON được |

---

## 12. Quy ước khi viết code

- Mọi chữ hiển thị bằng tiếng Việt, đặt trong file nội dung hoặc `src/ui/strings.ts`.
- Dữ liệu từ AI luôn đưa vào trang bằng `textContent`, không dùng `innerHTML` với chuỗi từ AI.
- Nút bấm tối thiểu 44px, có focus rõ ràng, chữ ≥ 16px trên điện thoại.
- Commit nhỏ theo từng mốc, mô tả bằng tiếng Việt hoặc tiếng Anh.
