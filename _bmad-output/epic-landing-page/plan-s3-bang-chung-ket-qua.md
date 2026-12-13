---
title: 'S3 — Bằng chứng kết quả'
type: feature
ticket: ''
created: '2026-12-13'
status: built
baseline_revision: 'dd5340f3ac41cc01c945de14d1ef5b62a533d67a'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-landing-page/prd-epic-landing-page/prd-epic-landing-page.md
  - _bmad-output/epic-landing-page/nguon-s3.md
  - AGENTS.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-09, REQ-11, REQ-12, REQ-16, REQ-20, INV-1, INV-2, INV-3, INV-4

**Problem:** Bốn phần Kết quả, Video demo, Chạy thử, Giới hạn đang là khung "Đang cập nhật"; giảng viên chưa thấy được tool làm tốt đến đâu và chạy thế nào.

**Approach:** Thay bốn placeholder bằng bốn component tĩnh lấy nội dung từ `src/data/site.ts`; số liệu chép từ `nguon-s3.md` (repo temptool `7792bea` và đánh giá nuScenes mini trong `D:\demo 3D`), video và ảnh chép vào `public/s3/`.

**Success signal:** Trang build được; bốn phần hiện đủ nội dung thật có nguồn; video phát được khi bấm; nút sao chép chép đúng lệnh; không cuộn ngang ở 360 px.

**Decisions** (người dùng giao "yolo" — tự chọn mặc định, sẽ chỉnh sau):
- Video là `demo.mp4` trong `D:\demo 3D`: bản render kết quả `lidar3d` trên nuScenes mini, không quay thao tác trên CVAT. Trang mô tả đúng như vậy; REQ-12 trong PRD sửa thành "video kết quả của tool".
- Video 20,8 MB giữ nguyên (dưới giới hạn 25 MiB/file của Cloudflare), tải lười: `preload="none"` + poster.
- Bảng kết quả tách hai nguồn: (1) đánh giá nuScenes mini 10 cảnh, (2) số liệu theo tác vụ từ README/UPDATE_LOG của temptool.
- Script đánh giá nuScenes mini (`run.py`, `build.py`, `render.py`, `report.md`, `viewer.html`) chép vào repo này để lệnh tái lập có nơi để trỏ tới.
- Ảnh `output.png` làm ảnh kết quả cho thẻ tác vụ `lidar3d` (OQ-7 một phần).
- Không bịa số đo: KR-1, KR-2 (REQ-17, REQ-18) cần người thật hoặc bản deploy — ghi vào deferred-work.

## Boundaries & Constraints

**Always:**
- INV-1: không chứa hay liên kết file trọng số đã fine-tune; script tái lập chỉ dùng trọng số công khai mà `lidar3d.WEIGHTS_URL` trỏ tới.
- INV-2: mỗi số liệu ghi kích thước mẫu, nguồn đo và "nhóm tự đo"; hai bộ số không trộn vào một dòng.
- INV-3: lệnh mẫu dùng placeholder `<job-id>`, `<MSSV>`; không có URL máy chủ CVAT, mật khẩu, API key.
- INV-4: trang tĩnh; JS duy nhất thêm vào là script nhỏ cho nút sao chép; không import Three.js ngoài component demo.
- Ghi nguồn dữ liệu nuScenes (CC BY-NC-SA 4.0, phi thương mại) cạnh kết quả/video và ở chân trang.

**Never:**
- Không đổi demo 3D (S2), lưới tác vụ ngoài ảnh `lidar3d`, phần Nhóm.
- Không deploy, không chạy Lighthouse hay thử người dùng (REQ-17, REQ-18).
- Không nhúng `demo.html` (12 MB) hay `results.json` (6,4 MB) vào trang.
- Không tự commit.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-09 | Xem kết quả | Cuộn tới `#ket-qua` | Tóm tắt nuScenes mini (404 khung, P/R/F1 tổng), bảng 10 cảnh, bảng theo tác vụ có cột Kết quả / Mẫu / Nguồn | Bảng rộng cuộn ngang trong khung riêng, trang không cuộn ngang |
| REQ-12 | Xem video | Bấm phát ở `#video-demo` | Video 27 s phát; trước khi bấm chỉ tải poster | No error expected |
| REQ-16 | Video lỗi | File video không tải được | Liên kết "Mở video trực tiếp" luôn hiện dưới video | Liên kết vẫn dùng được |
| REQ-11 | Sao chép lệnh | Bấm "Sao chép" cạnh một khối lệnh | Lệnh vào clipboard, nút đổi chữ "Đã chép" rồi trở lại | Clipboard bị chặn → nút ghi "Chọn và chép tay", khối lệnh được chọn sẵn |
| REQ-20 | Đọc giới hạn | Cuộn tới `#gioi-han` | Câu chung "bản nháp cần người duyệt, đo trên mẫu nhỏ" + giới hạn cụ thể | No error expected |
| INV-3 | Lệnh mẫu | Mọi khối lệnh | Chỉ placeholder, không thông tin đăng nhập | No error expected |

</frozen-after-approval>

## Code Map

- `src/pages/index.astro` -- đang map `pendingSections` qua `Placeholder`; thay bằng `Results`, `Video`, `TryIt`, `Limits` theo thứ tự PRD.
- `src/components/Placeholder.astro` -- chỉ S3 dùng; xóa cùng `pendingSections`.
- `src/data/site.ts` -- nơi duy nhất chứa nội dung; thêm `evalMini`, `taskResults`, `commands`, `limits`, `video`; `tasks` thẻ `lidar3d` thêm `image`. Giữ `PENDING` (còn dùng ở `course`, `demoLayers`).
- `src/components/Tasks.astro`, `Team.astro` -- mẫu bố cục: `section.border-t.border-line > div.mx-auto.max-w-6xl.px-4.py-16`, `h2.text-3xl.font-bold.text-white`, thẻ `rounded-lg border border-line bg-surface`.
- `src/components/Footer.astro` -- thêm dòng ghi nguồn nuScenes.
- `src/styles/global.css` -- token `accent`, `surface`, `surface-raised`, `line`; không cần thêm.
- `D:\demo 3D\` -- nguồn: `demo.mp4`, `compare.png`, `output.png`, `metrics.csv`, script đo.
- `nguon-s3.md` -- toàn bộ số liệu và câu chữ nguồn.

## Tasks & Acceptance

**Execution:**
- [x] `public/s3/` -- chép `demo.mp4`; chuyển `compare.png`, `output.png` sang JPEG chất lượng ~82 (Pillow) -- ảnh nhẹ cho poster và thẻ tác vụ.
- [x] `scripts/eval-nuscenes-mini/` -- chép `run.py`, `build.py`, `render.py`, `report.md`, `viewer.html` kèm `README.md` ngắn -- lệnh tái lập có nơi trỏ tới.
- [x] `src/data/site.ts` -- thêm dữ liệu S3 từ `nguon-s3.md`, ảnh cho `lidar3d`, bỏ `pendingSections`.
- [x] `src/components/Results.astro` -- tóm tắt + bảng 10 cảnh + bảng theo tác vụ.
- [x] `src/components/Video.astro` -- `<video controls preload="none" playsinline poster>` + liên kết trực tiếp + chú thích dòng thời gian và nguồn.
- [x] `src/components/TryIt.astro` -- các khối lệnh có nút sao chép (script nhỏ).
- [x] `src/components/Limits.astro` -- câu chung + danh sách giới hạn.
- [x] `src/pages/index.astro`, xóa `src/components/Placeholder.astro`, `src/components/Footer.astro` -- nối các phần, ghi nguồn nuScenes.
- [x] `prd-epic-landing-page.md` REQ-12, `deferred-work.md` -- sửa REQ-12; ghi KR-1/KR-2, nén video, ảnh 12 tác vụ còn lại.

**Acceptance Criteria:**
- INV-2: WHERE một số liệu hiện trên trang, the trang shall ghi kèm kích thước mẫu và nguồn đo, và phần Kết quả shall ghi "nhóm tự đo".
- INV-1: the trang shall không chứa chuỗi `.pth` hay liên kết tới file trọng số.
- REQ-15: WHEN xem ở 360 px, the trang shall có `scrollWidth` bằng `clientWidth`.

## Implementation Notes

- Ảnh JPEG q82: `compare.jpg` 182 KB (poster + ảnh cạnh tóm tắt), `output.jpg` 174 KB (thẻ `lidar3d`). `demo.mp4` chép nguyên.
- `scripts/eval-nuscenes-mini/` thêm `.gitignore` cho đầu ra khi chạy lại (`temptool/`, `*.pth`, `results.json`, ảnh, video).
- Lệnh tái lập trên trang clone repo trang này (`siteRepoUrl` trong `site.ts`) rồi `cd scripts/eval-nuscenes-mini/`; nếu repo trang để private thì lệnh không dùng được.
- Số định dạng bằng `Intl.NumberFormat('vi-VN')` (61,59%; 14.104), dữ liệu gốc giữ dạng số trong `site.ts`.
- Astro bỏ khoảng trắng xuống dòng giữa chữ và thẻ: dùng `{' '}` ở các chỗ chữ nối liên kết/`<code>`.
- Khối lệnh dùng `whitespace-pre-wrap` thay vì cuộn ngang; nút sao chép đọc `textContent` nên không ảnh hưởng.
- Ngoài REQ-12, sửa thêm UJ-3 bước 1 của PRD cho khớp ("video kết quả của tool").
- Xác minh: `pnpm check` 0 lỗi; `pnpm build` xong, `dist/s3/demo.mp4` có, bốn id có trong `dist/index.html`, `.pth` = 0. Chrome headless (CDP) 1440×900 và 360×780: `scrollWidth == clientWidth`, poster tải, mp4 không tải trước khi phát, phát được (27 s, 1440 px), nút sao chép ra "Đã chép" và clipboard đúng lệnh, clipboard bị chặn ra "Chọn và chép tay" + chọn sẵn khối lệnh.

## Plan Change Log

## Review Triage Log

**Lượt 1 (quick)** — high 0 · medium 1 · low 6 · false 1 · maybe-false 0 · rejected 1. Ngoài ra, trước review: thêm 12 tác vụ vào bảng 2 (REQ-09) và sửa ghi chú đăng nhập theo README.

| # | Phát hiện | Verdict | Route | Bằng chứng / hành động |
|---|---|---|---|---|
| 1 | Số liệu 12 tác vụ không có trong `nguon-s3.md` | low | patch | Số có thật trong README (bảng Task coverage, đã đọc); bổ sung bảng vào `nguon-s3.md`. Lệch 86/87, 7 vùng/14 là hai phép đếm khác nhau trong README. |
| 2 | Dòng seg không có số liệu | low | patch | Thêm "162 đa giác (regression)" và tách mẫu 70 ảnh cho rider/scooter. |
| 3 | Ghi chú mật khẩu không có nguồn | false | — | README dòng 138–139: mật khẩu hỏi qua dấu nhắc ẩn, không lưu. Đã ghi nguồn vào `nguon-s3.md`. |
| 4 | Ảnh thẻ lidar3d từ lần chạy chỉ có CenterPoint, mô tả thẻ nói PointPillars + track; thiếu ghi nguồn nuScenes | medium | patch | Bỏ `image` khỏi thẻ lidar3d, xóa `public/s3/output.jpg`. |
| 5 | `<img>` trong `Tasks.astro` thiếu width/height | low | rejected | Sau #4 không còn thẻ nào có ảnh; sửa khi thêm ảnh tác vụ (đã có trong deferred-work). |
| 6 | Câu dẫn bảng 2 gán "trọng số fine-tune" cho mọi dòng lidar3d | low | patch | Ghi rõ "lidar3d mặc định"; các dòng thử nghiệm dùng cấu hình ghi trong dòng. |
| 7 | PRD còn "Video tool chạy trên CVAT" và ví dụ 111 track | low | patch | Sửa thành "Video kết quả của tool" và "73 track" (mặc định hiện tại). |
| 8 | Repo trang private thì lệnh tái lập thất bại | low | defer | Ghi vào `deferred-work.md`. |
| 9 | `limits.summary` bỏ qua mẫu nhỏ của tác vụ 2D | low | patch | Thêm "các tác vụ 2D phần lớn chỉ đo trên 1–20 ảnh hoặc frame". |

## Design Notes

- Bảng rộng đặt trong `div.overflow-x-auto` để giữ REQ-15; bảng theo tác vụ trên mobile vẫn là bảng (ít cột: Tác vụ, Kết quả, Mẫu, Nguồn).
- Nút sao chép: một `<script>` trong `TryIt.astro`, gắn sự kiện cho `[data-copy]`, đọc `textContent` của `<code>` liền kề. Không thư viện.
- Số dùng dấu phẩy thập phân kiểu Việt (61,59%) cho thống nhất với nguồn.

## Verification

**Commands:**
- `pnpm check` -- expected: 0 errors.
- `pnpm build` -- expected: build xong, `dist/s3/demo.mp4` và `dist/index.html` có đủ `#ket-qua`, `#video-demo`, `#chay-thu`, `#gioi-han`.
- `grep -c "\.pth" dist/index.html` -- expected: 0.

**Manual checks:**
- Chrome headless 1440×900 và 360 px: bốn phần hiện, không cuộn ngang, video có poster, nút sao chép đổi chữ.
