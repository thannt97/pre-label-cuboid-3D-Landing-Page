---
title: 'S2 — Demo 3D LiDAR hai lớp cuboid'
type: feature
ticket: ''
created: '2026-12-12'
status: built
baseline_revision: 'ea0a5d90a1654236a46559317731f93628fb1a21'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-landing-page/prd-epic-landing-page/prd-epic-landing-page.md
  - AGENTS.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-07, INV-1, INV-2, INV-3

**Problem:** Khung `#demo-3d` ở màn hình đầu đang trống; giảng viên chưa thấy được cuboid 3D trên point cloud — điểm nhấn của tool.

**Approach:** Một script Python xuất cảnh job 34 từ CVAT local thành file dữ liệu nhẹ trong `public/demo/`; một component Astro nạp Three.js khi khung demo vào màn hình, vẽ point cloud và cuboid theo frame, với hai lớp cuboid: "Nhãn vẽ tay" (job 34) và "Output auto-annotate" (job bản sao, nạp khi có dữ liệu).

**Success signal:** Trên trang deploy, demo phát 5 frame, xoay/zoom được, bật tắt và chuyển lớp cuboid được; chú thích ghi đúng nguồn từng lớp.

**Decisions:**
- Người dùng chọn phương án hai lớp (nhãn vẽ tay + output tool, có nút chuyển). Cuboid job 34 do người vẽ tay.
- REQ-02 trong PRD được sửa theo quyết định này.

## Boundaries & Constraints

**Always:**
- INV-1: không đưa checkpoint hay trọng số model vào repo hoặc trang.
- INV-2: mỗi lớp có chú thích nguồn đúng sự thật: lớp tay ghi "Nhãn vẽ tay trên CVAT — task D26-N53-P1-01, 5 frame"; lớp tool ghi "Output auto-annotate (`lidar3d`), chưa qua người sửa".
- INV-3: script đọc URL, user, mật khẩu CVAT từ biến môi trường (`CVAT_URL`, `CVAT_USER`, `CVAT_PASSWORD`); không ghi thông tin đăng nhập vào repo, plan hay file xuất ra.
- Three.js chỉ được import trong component demo và chỉ nạp khi khung demo vào màn hình (AGENTS.md).
- Trang vẫn là static output (INV-4).

**Never:**
- Không chạy model trên trang; không gọi CVAT từ trình duyệt.
- Không ghi bất cứ gì vào CVAT (script chỉ đọc).
- Không làm phần bảng kết quả, video, lệnh chạy thử — thuộc S3.
- Không tự commit.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-02 | Hiển thị cảnh | `public/demo/` có dữ liệu job 34 | Point cloud và cuboid lớp "Nhãn vẽ tay" hiện ở frame 0 | No error expected |
| REQ-03 | Xoay, zoom | Kéo chuột / chạm, cuộn / pinch | Camera xoay quanh cảnh, zoom vào/ra | No error expected |
| REQ-04 | Phát frame | Bấm Phát / Dừng | Lần lượt frame 0→4 rồi lặp; Dừng giữ frame hiện tại; hiện số frame | No error expected |
| REQ-05 | Bật tắt cuboid | Bấm nút cuboid | Ẩn hoặc hiện toàn bộ cuboid của lớp đang chọn | No error expected |
| INV-2 | Chuyển lớp | Bấm chọn lớp | Cuboid và chú thích đổi theo lớp | Lớp tool chưa có dữ liệu → nút lớp tool bị vô hiệu, ghi "Output tool — đang cập nhật" |
| REQ-06 | Không có WebGL | Trình duyệt không tạo được WebGL context | Hiện ảnh tĩnh nhìn từ trên xuống của frame 0 kèm cuboid | No error expected |
| REQ-07 | Đang tải | Dữ liệu chưa tải xong | Hiện ảnh xem trước (cùng ảnh tĩnh) tại khung demo | Tải dữ liệu lỗi → giữ ảnh tĩnh, ghi "Không tải được demo 3D" |

</frozen-after-approval>

## Code Map

- `src/components/Hero.astro` -- khung `#demo-3d` (div 16:9, nền lưới, chữ "đang cập nhật") cần thay bằng component demo; giữ nguyên phần chữ và nút GitHub bên trái.
- `src/data/site.ts` -- nơi chứa nội dung; thêm chú thích nguồn hai lớp ở đây.
- `astro.config.mjs` -- `output: 'static'`; không cần đổi.
- `wrangler.jsonc` -- deploy `./dist`; file trong `public/demo/` tự đi theo.
- CVAT local (đã kiểm tra; thông tin đăng nhập người dùng giữ ngoài repo, truyền qua biến môi trường khi chạy):
  - Job 34 / task 34: 5 frame `pointcloud/000000.pcd`…`000004.pcd`; tải bằng `GET /api/jobs/34/data?type=chunk&index=0&quality=original` → zip chứa 5 file `.pcd`.
  - PCD: `FIELDS x y z intensity`, float32, `DATA binary`, 45000 điểm/frame; x −54…54, y −24…52, z −2…3.5 (z hướng lên); intensity luôn bằng 1 → tô màu theo độ cao z.
  - `GET /api/jobs/34/annotations` → `tracks` (22 track, 0 shape rời), mỗi shape `type: cuboid`, `points` 16 số: `[x, y, z, rx, ry, rz, sx, sy, sz, 0…]` — tâm, góc quay (rad), kích thước đầy đủ; có `outside`.
  - Track chỉ lưu keyframe (1–3 shape mỗi track): giữa hai keyframe nội suy tuyến tính; sau keyframe cuối không `outside` thì giữ nguyên đến frame cuối; shape `outside: true` nghĩa là track biến mất từ frame đó.
  - Nhãn: `GET /api/labels?task_id=34` → Car, Van, Truck, Pedestrian, Cyclist.
- Môi trường: Python có `numpy` 2.5.5 và `Pillow` 13.0.0; `three` 0.187.0 (kèm type `@types/three`).

## Tasks & Acceptance

**Execution:**
- [x] `scripts/export_demo.py` -- đọc CVAT qua API bằng biến môi trường; tham số `--job`, `--layer manual|tool`; ghi `public/demo/points.bin` (chỉ khi `--layer manual`), `public/demo/boxes-<layer>.json` và `public/demo/preview.png` -- tạo dữ liệu demo tái lập được
- [x] `public/demo/points.bin`, `public/demo/boxes-manual.json`, `public/demo/preview.png` -- chạy script với `--job 34 --layer manual` -- dữ liệu thật cho demo
- [x] `package.json` -- thêm `three` và `@types/three` -- dependency demo
- [x] `src/components/LidarDemo.ts` -- logic Three.js: nạp dữ liệu, vẽ điểm, vẽ cuboid, OrbitControls, phát frame, bật tắt, chuyển lớp, phát hiện WebGL -- REQ-02..REQ-07
- [x] `src/components/LidarDemo.astro` -- khung demo, ảnh preview, thanh điều khiển (Phát/Dừng, số frame, Cuboid bật/tắt, chọn lớp), chú thích nguồn; script nạp `LidarDemo.ts` khi khung vào màn hình -- REQ-03..REQ-07, INV-2
- [x] `src/components/Hero.astro` -- thay khung `#demo-3d` bằng `<LidarDemo />` -- REQ-01 giữ nguyên
- [x] `src/data/site.ts` -- thêm chú thích nguồn của hai lớp -- INV-2
- [x] `_bmad-output/epic-landing-page/prd-epic-landing-page/prd-epic-landing-page.md` -- sửa REQ-02 thành: "Demo 3D shall hiển thị point cloud thật với hai lớp cuboid tính sẵn: nhãn vẽ tay và output của tool." và cập nhật `updated:` -- khớp quyết định của người dùng

**Acceptance Criteria:**
- REQ-02: WHEN trang tải xong demo, the demo 3D shall hiển thị 5 frame point cloud của job 34 và cuboid lớp "Nhãn vẽ tay".
- INV-2: WHILE một lớp cuboid đang hiển thị, the demo 3D shall hiển thị chú thích nguồn của đúng lớp đó.
- INV-3: The repo shall không chứa thông tin đăng nhập CVAT trong code, plan hay dữ liệu xuất ra.
- The trang shall chỉ tải Three.js khi khung demo sắp vào màn hình.
- REQ-15: WHILE chiều rộng từ 360 px đến 1920 px, the demo 3D shall nằm gọn trong khung, không gây cuộn ngang.

## Implementation Notes

- Triển khai trực tiếp trong phiên chính (không dùng subagent): script xuất dữ liệu cần thông tin đăng nhập CVAT của người dùng, chỉ có trong phiên này và chỉ truyền qua biến môi trường lúc chạy.
- `scripts/export_demo.py --job 34 --layer manual`: 5 frame, 22 track → 110 cuboid theo frame (22 mỗi frame); `points.bin` 600 KB (20.000 điểm/frame), `boxes-manual.json` 10 KB, `preview.png` 80 KB. Ảnh preview kiểm bằng mắt: cuboid nằm đúng trên xe và người đi bộ.
- `three` ghim `0.187.0`, `@types/three` `0.187.0` (dev).
- Thanh điều khiển luôn hiện nhưng bị vô hiệu cho đến khi demo sẵn sàng — tránh nhảy bố cục khi tải xong.
- Kiểm tra trong Chrome headless (WebGL qua SwiftShader): 1440×900 — canvas Three.js r187 hiện, frame tự chạy, nút lớp tool bị vô hiệu với tooltip "Output tool — đang cập nhật."; iframe 360 px — `scrollWidth` = `clientWidth`, không phần tử nào vượt mép; `--disable-webgl` — giữ ảnh tĩnh, trạng thái "Trình duyệt không hỗ trợ WebGL — đang hiển thị ảnh tĩnh."
- Three.js nằm trong chunk riêng `LidarDemo.*.js`, chỉ import động khi khung demo cách màn hình 200 px.
- PRD: REQ-02 đã sửa theo quyết định hai lớp; lint PRD sạch.

## Plan Change Log

## Review Triage Log

**Lượt 1 (quick):** high 0 · medium 4 · low 6 · false 0 · maybe-false 0 · patch 8 · defer 1 · reject 2.

| # | Phát hiện | Verdict | Route | Bằng chứng / xử lý |
|---|---|---|---|---|
| 1 | Hai vòng `requestAnimationFrame` chạy song song | medium | patch | Đúng: IntersectionObserver gọi ngay lần đầu và `startDemo` cũng gọi `loop`. Thêm cờ `looping`, chỉ một vòng chạy. |
| 2 | Timer frame vẫn chạy khi demo khuất màn hình | low | patch | Callback chỉ đổi frame khi `visible`. |
| 3 | `renderBoxes` dựng lại `LineSegments` mỗi frame thay vì giữ một object mỗi track | low | reject | Lệch Design Notes nhưng chỉ khoảng 22 object mỗi 700 ms, dùng chung geometry và material; người dùng không thấy khác biệt; sửa sẽ thêm cấu trúc theo dõi track. |
| 4 | Lỗi tải chunk Three.js để chữ "Đang tải" mãi (REQ-07) | medium | patch | `import()` đưa vào trong `try`; lỗi hiện "Không tải được demo 3D". |
| 5 | Máy không có WebGL vẫn tải Three.js | low | patch | Kiểm tra WebGL chuyển vào script Astro, trước `import()`. Chrome `--disable-webgl` xác nhận ảnh tĩnh và thông báo. |
| 6 | "Output tool — đang cập nhật" chỉ nằm trong tooltip (INV-2) | medium | patch | Thêm dòng chữ hiển thị `data-tool-pending`, ẩn khi có `boxes-tool.json`. |
| 7 | `aria-live` trên số frame đọc lặp mỗi 700 ms | low | patch | Bỏ `aria-live`. |
| 8 | Dùng `<script>` + IntersectionObserver thay vì `client:*` như AGENTS.md ghi | low | defer | Mục đích quy ước (chỉ tải Three.js khi cần) được giữ; sửa câu chữ trong AGENTS.md → defer. |
| 9 | `Hero.astro` bị đổi LF → CRLF | low | patch | Chuyển lại LF; diff còn 2 dòng thêm, 14 dòng xoá. |
| 10 | Nội suy góc yaw không xử lý ±π | medium | patch | Nội suy theo đường ngắn nhất; 3.10 → −3.10 cho giữa là π. Dữ liệu job 34 xuất lại không đổi. |
| 11 | `read_pcd` chỉ đọc PCD float32 binary | low | reject | Dữ liệu nguồn từ cùng CVAT đều là định dạng này; sửa cần thêm nhánh đọc nhiều kiểu. |

Sau khi sửa: `pnpm check` 0 lỗi, `pnpm build` thành công, Chrome headless: canvas three.js r187, frame tự chạy, dòng "Output tool — đang cập nhật." hiển thị, `--disable-webgl` giữ ảnh tĩnh.

## Design Notes

- **Định dạng dữ liệu** (nhẹ, không cần parser PCD trên trình duyệt):
  - `points.bin`: header nhỏ rồi các mảng `Int16` (x, y, z nhân 100 → cm), mỗi frame giảm còn khoảng 20.000 điểm bằng lấy mẫu đều → khoảng 5 × 20.000 × 6 byte ≈ 600 KB.
  - `boxes-<layer>.json`: đã nội suy sẵn theo frame, trình duyệt không phải hiểu keyframe CVAT.
  ```json
  { "source": "manual", "frames": [[{ "track": 7, "label": "Car", "c": [15.66, 6.12, -0.98], "r": 0, "s": [3.48, 1.53, 1.38] }]] }
  ```
- **Trục toạ độ:** CVAT dùng z hướng lên; trong Three.js đặt cả cảnh vào một `Group` xoay −90° quanh trục X để z thành hướng lên.
- **Cuboid:** `LineSegments` từ `EdgesGeometry(BoxGeometry)`, màu theo nhãn; mỗi track giữ một object, chỉ cập nhật vị trí theo frame.
- **Ảnh preview:** script vẽ ảnh nhìn từ trên xuống của frame 0 (điểm tô theo độ cao, khung cuboid lớp tay) bằng Pillow, 1280×720.
- **Lớp tool:** component thử tải `boxes-tool.json`; không có file (404) thì nút lớp tool bị vô hiệu. Khi có id job, chỉ cần chạy `python scripts/export_demo.py --job <id> --layer tool`.
- **Giảm tải:** `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`; dừng vòng render khi khung ra khỏi màn hình.

## Verification

**Commands:**
- `pnpm check` -- expected: 0 errors
- `pnpm build` -- expected: thành công; `dist/demo/points.bin`, `dist/demo/boxes-manual.json`, `dist/demo/preview.png` tồn tại
- `grep -rnE "CVAT_(USER|PASSWORD)\s*=\s*['\"][^'\"]+" src public scripts` -- expected: không có kết quả (không gán cứng thông tin đăng nhập)
- `grep -c "three" dist/index.html` -- expected: 0 (Three.js nằm trong chunk riêng)

**Manual checks (if no CLI):**
- `pnpm dev`, mở trang: demo phát 5 frame, xoay/zoom, bật tắt cuboid, lớp tool hiện "đang cập nhật"; ở 360 px không cuộn ngang; tắt WebGL thì thấy ảnh tĩnh.
