---
title: "Landing page giới thiệu tool gán nhãn tự động cuboid 3D"
template: prd-epic
label: "Epic PRD"
version: 1.2.0
status: final
created: "2026-12-12"
updated: "2026-12-13"
sources:
  - "https://github.com/lto7777777/temptool (README, đọc 2026-12-12; README, UPDATE_LOG, requirements, tasks.json @ 7792bea, đọc 2026-12-13)"
  - "D:\\demo 3D (S3.md, metrics.csv, demo.mp4, ảnh minh họa; đọc 2026-12-13)"
---

# Landing page giới thiệu tool gán nhãn tự động cuboid 3D

## Table of Contents

- [Context](#context) — sản phẩm, người đọc, kết quả then chốt
- [Invariants](#invariants) — các quy tắc không được vi phạm
- [Journeys and flows](#journeys-and-flows) — giảng viên đi qua trang thế nào
- [Requirements](#requirements) — REQ-01 đến REQ-20
- [Rules, edge cases and failure modes](#rules-edge-cases-and-failure-modes) — lỗi tải, WebGL, thiếu dữ liệu
- [Instrumentation](#instrumentation) — cách đo KR-1, KR-2
- [Seams](#seams) — GitHub, dữ liệu demo, video, Cloudflare Pages
- [Product specifics](#product-specifics) — thứ tự nội dung, giọng văn
- [Chunky story slice map](#chunky-story-slice-map) — 3 story và ma trận phủ REQ
- [Open questions](#open-questions) — những gì nhóm cần bổ sung

## Context

- **Sản phẩm được giới thiệu:** `auto-annotate` ([temptool](https://github.com/lto7777777/temptool)) — CLI Python (`annotate.py`) gán nhãn sơ bộ cho job CVAT để người kiểm tra và sửa lại. Trang chỉ giới thiệu **một tác vụ: pre-label cuboid 3D từ LiDAR (`lidar3d`)**; các tác vụ 2D khác của tool không đưa lên trang (quyết định của nhóm, 2026-12-13).
- **Vấn đề:** gán nhãn tay trên CVAT tốn nhiều thời gian, nhất là cuboid 3D qua nhiều frame LiDAR; tool tạo bản nháp để người chỉ cần duyệt và sửa.
- **Người đọc:** giảng viên chấm bài. Bối cảnh là dự án học tập theo môn học, nhóm sinh viên làm.
- **Hành động mong muốn:** giảng viên xem demo 3D, xem bảng kết quả, xem video demo, mở repo GitHub; ai muốn thì chạy thử theo lệnh trên trang.
- **Demo 3D:** hiển thị kết quả tính sẵn — point cloud và cuboid hiện dần theo frame; trang không chạy model.
- **Ngoài phạm vi:** host hoặc chạy tool trên trang; công bố checkpoint LiDAR đã fine-tune; form liên hệ hay backend.
- **Danh từ dùng chung:** *trang* (landing page), *tool* (`auto-annotate`), *demo 3D* (khung Three.js hiển thị point cloud và cuboid), *tác vụ* (`lidar3d` — pre-label cuboid 3D), *bảng kết quả*.

**Kết quả then chốt**

| ID | Kết quả | Passable | Good | Excellent | Đo bằng |
|---|---|---|---|---|---|
| **KR-1 — Hiểu nhanh** | Người đọc trả lời đúng 3 câu kiểm tra (tool làm gì, điểm nhấn là gì, kết quả LiDAR) sau khi xem trang | ≤ 5 phút | ≤ 3 phút | ≤ 2 phút | Thử với 2 người chưa biết tool, bấm giờ (bạn cùng khóa, thay cho giảng viên) |
| **KR-2 — Tải nhanh** | Điểm Lighthouse Performance trên mobile | ≥ 80 | ≥ 90 | ≥ 95 | Lighthouse trên bản deploy Cloudflare Pages |

## Invariants

- **INV-1 — Không công bố checkpoint:** Trang shall không chứa hoặc liên kết tới file trọng số LiDAR đã fine-tune.
- **INV-2 — Số liệu trung thực:** Trang shall ghi kèm mỗi số liệu kết quả kích thước mẫu và ghi chú "nhóm tự đo".
- **INV-3 — Không lộ thông tin truy cập:** Trang shall không hiển thị API key, mật khẩu, địa chỉ máy chủ CVAT riêng hoặc MSSV dùng để đăng nhập trong lệnh mẫu.
- **INV-4 — Trang tĩnh:** Trang shall hoạt động đầy đủ khi chỉ được phục vụ dưới dạng file tĩnh, không cần backend.

## Journeys and flows

**UJ-1 — Giảng viên nắm được tool trong ba phút.**
1. Cô Lan (giảng viên) mở link trang từ bài nộp của nhóm. Màn hình đầu hiện tên tool, một câu mô tả và demo 3D đang phát cảnh LiDAR có cuboid. (REQ-01, REQ-02, REQ-04)
2. Cô cuộn xuống phần "Cách hoạt động": job CVAT → tool tạo bản nháp → người duyệt và sửa → đẩy lại CVAT. (REQ-10)
3. Cô đọc phần tác vụ pre-label cuboid 3D: đầu vào, đầu ra, model và các bước một lần chạy. (REQ-08)
4. Cô xem bảng kết quả: ví dụ `lidar3d` mặc định tạo 73 track trên job 2801 (40 frame), kèm ghi chú "nhóm tự đo". (REQ-09, REQ-20)
5. **Giá trị:** cô hiểu tool làm gì và làm tốt đến đâu, rồi bấm vào repo GitHub để xem code. (REQ-13)

**UJ-2 — Giảng viên tự xem kỹ demo 3D.**
1. Cô kéo chuột trên demo để xoay và cuộn để zoom vào một chiếc xe. (REQ-03)
2. Cô bấm dừng ở một frame và tắt lớp cuboid để so với point cloud gốc. (REQ-04, REQ-05)
3. **Giá trị:** cô thấy cuboid bám đúng vật thể qua các frame.
- *Nhánh khác:* máy không hỗ trợ WebGL → trang hiện ảnh tĩnh và video thay cho demo. (REQ-06)

**UJ-3 — Giảng viên kiểm chứng tool chạy thật.**
1. Cô xem video kết quả của tool. (REQ-12, REQ-16)
2. Cô sao chép lệnh cài đặt và lệnh chạy mẫu để thử. (REQ-11)
3. Cô đọc phần "Giới hạn": kết quả là bản nháp cần người duyệt, số liệu đo trên mẫu nhỏ. (REQ-20)

**UJ-4 — Giảng viên biết ai làm gì.**
1. Cô xem phần nhóm: tên, MSSV và phần việc của từng thành viên. (REQ-14)

## Requirements

- **REQ-01 — Màn hình đầu:** Trang shall hiển thị tên tool, một câu mô tả và demo 3D trong màn hình đầu tiên.
- **REQ-02 — Dữ liệu demo thật:** Demo 3D shall hiển thị point cloud thật với hai lớp cuboid tính sẵn: output của tool và nhãn chuẩn để so sánh. (Cập nhật 2026-12-13: dùng nuScenes mini scene-0061 — output lidar3d và nhãn chuẩn nuScenes từ cùng lần đo với bảng Kết quả, thay cho nhãn vẽ tay job 34.)
- **REQ-03 — Xoay và zoom:** WHEN người xem kéo hoặc cuộn trên demo 3D, demo 3D shall xoay hoặc zoom camera theo thao tác.
- **REQ-04 — Phát theo frame:** Demo 3D shall phát lần lượt các frame của cảnh và cho phép dừng hoặc phát tiếp.
- **REQ-05 — Bật tắt cuboid:** WHEN người xem bấm nút bật tắt cuboid, demo 3D shall ẩn hoặc hiện toàn bộ cuboid.
- **REQ-06 — Không có WebGL:** IF trình duyệt không hỗ trợ WebGL, THEN trang shall hiển thị ảnh tĩnh của cảnh thay cho demo 3D.
- **REQ-07 — Đang tải demo:** IF dữ liệu demo 3D chưa tải xong, THEN trang shall hiển thị ảnh xem trước của cảnh tại vị trí demo 3D.
- **REQ-08 — Tác vụ pre-label cuboid 3D:** Trang shall hiển thị tác vụ `lidar3d` với đầu vào, đầu ra, model và các bước xử lý; không hiển thị các tác vụ 2D. (Cập nhật 2026-12-13, thay cho lưới 13 tác vụ.)
- **REQ-09 — Bảng kết quả:** Trang shall hiển thị bảng kết quả theo tác vụ, mỗi dòng có số liệu, kích thước mẫu và nguồn đo.
- **REQ-10 — Cách hoạt động:** Trang shall hiển thị sơ đồ quy trình từ job CVAT đến bản nháp, người duyệt và đẩy lại CVAT.
- **REQ-11 — Chạy thử:** Trang shall hiển thị lệnh cài đặt và lệnh chạy mẫu, mỗi lệnh có nút sao chép.
- **REQ-12 — Video demo:** Trang shall nhúng một video kết quả của tool, kèm mô tả đúng video thể hiện gì (cập nhật 2026-12-13: video hiện có là bản render kết quả `lidar3d` trên nuScenes mini, không quay thao tác trên CVAT).
- **REQ-13 — Liên kết GitHub:** Trang shall hiển thị liên kết tới repo GitHub ở màn hình đầu và ở cuối trang.
- **REQ-14 — Thành viên nhóm:** Trang shall hiển thị tên, MSSV và phần việc của từng thành viên nhóm.
- **REQ-15 — Nhiều kích thước màn hình:** Trang shall hiển thị đủ nội dung, không cuộn ngang, ở chiều rộng từ 360 px đến 1920 px.
- **REQ-16 — Video lỗi:** IF video demo không tải được, THEN trang shall hiển thị liên kết mở video trực tiếp.
- **REQ-17 (KR-2) — Đo tốc độ:** WHEN nhóm deploy bản mới, nhóm shall chạy Lighthouse mobile và ghi điểm Performance.
- **REQ-18 (KR-1) — Đo mức hiểu:** WHEN trang hoàn thành bản đầu, nhóm shall thử với 2 người và ghi thời gian trả lời đúng 3 câu kiểm tra.
- **REQ-19 — Ngôn ngữ:** Trang shall hiển thị toàn bộ nội dung bằng tiếng Việt.
- **REQ-20 — Giới hạn:** Trang shall có phần "Giới hạn" nêu rằng kết quả là bản nháp cần người duyệt và số liệu đo trên mẫu nhỏ.

## Rules, edge cases and failure modes

| Trường hợp | Trang làm gì |
|---|---|
| Trình duyệt không hỗ trợ WebGL | Hiện ảnh tĩnh của cảnh thay demo 3D (REQ-06) |
| Dữ liệu demo đang tải hoặc mạng chậm | Hiện ảnh xem trước tại vị trí demo (REQ-07) |
| Video không tải được hoặc bị chặn | Hiện liên kết mở video trực tiếp (REQ-16) |
| Màn hình điện thoại hẹp | Bố cục một cột, không cuộn ngang (REQ-15) |
| Số liệu chưa đo hoặc mẫu quá nhỏ | Không đưa lên bảng, hoặc ghi rõ kích thước mẫu (INV-2) |
| Lệnh mẫu chứa thông tin đăng nhập | Thay bằng placeholder như `<job-id>`, `<MSSV>` (INV-3) |

## Instrumentation

| KR | Đo gì | Ở đâu | Ai đọc |
|---|---|---|---|
| KR-1 | Thời gian 2 người trả lời đúng 3 câu kiểm tra (REQ-18) | Ghi chú của nhóm | Nhóm |
| KR-2 | Điểm Lighthouse Performance mobile (REQ-17) | Lighthouse trên bản deploy | Nhóm |

## Seams

| Phía bên kia | Trang cần gì | Ai sở hữu | Nếu không có |
|---|---|---|---|
| Repo [temptool](https://github.com/lto7777777/temptool) | Liên kết, tên tác vụ, lệnh chạy, số liệu từ README | Nhóm | Liên kết vẫn hiện; số liệu lấy từ bản README đã đọc |
| Dữ liệu demo (point cloud + cuboid export từ CVAT) | Một cảnh LiDAR đã tính sẵn, chuyển sang định dạng demo 3D đọc được | Nhóm | Demo hiện ảnh xem trước (REQ-07) |
| Nơi lưu video (YouTube hoặc tương tự) | Video kết quả của tool | Nhóm | Hiện liên kết trực tiếp (REQ-16) |
| Cloudflare Pages | Phục vụ trang tĩnh | Nhóm | Không có trang |

## Product specifics

### Nội dung và giọng văn

- **Thứ tự các phần:** Màn hình đầu (tên, mô tả, demo 3D, nút GitHub) → Vì sao cần tool → Cách hoạt động → Tác vụ pre-label cuboid 3D → Kết quả → Video demo → Chạy thử → Giới hạn → Nhóm → Chân trang (GitHub, tên nhóm, ghi nguồn nuScenes).
- **Giọng văn:** kỹ thuật, ngắn gọn, trung thực; không phóng đại, mọi số liệu đi kèm nguồn.
- **Nền tảng:** trình duyệt desktop là chính (giảng viên chấm trên máy tính), vẫn hiển thị tốt trên điện thoại.

## Chunky story slice map

| Story | Kết quả | Journey |
|---|---|---|
| **S1 — Trang nội dung hoàn chỉnh** | Khởi tạo Astro, dựng toàn bộ các phần tĩnh, responsive, deploy lên Cloudflare Pages | UJ-1 (bước 2, 3, 5), UJ-4 |
| **S2 — Demo 3D LiDAR** | Chuyển một cảnh thật sang dữ liệu demo, dựng khung Three.js có xoay, phát frame, bật tắt cuboid và các phương án dự phòng | UJ-1 (bước 1), UJ-2 |
| **S3 — Bằng chứng kết quả** | Bảng kết quả, video demo, lệnh chạy thử, phần Giới hạn, và đo KR-1, KR-2 | UJ-1 (bước 4), UJ-3 |

**Ma trận phủ 100% REQ**

| Mục | Story | Mục | Story |
|---|---|---|---|
| REQ-01 | S1 | REQ-13 | S1 |
| REQ-02 | S2 | REQ-14 | S1 |
| REQ-03 | S2 | REQ-15 | S1 |
| REQ-04 | S2 | REQ-16 | S3 |
| REQ-05 | S2 | REQ-17 (KR-2) | S3 |
| REQ-06 | S2 | REQ-18 (KR-1) | S3 |
| REQ-07 | S2 | REQ-19 | S1 |
| REQ-08 | S1 | REQ-20 | S3 |
| REQ-09 | S3 | INV-1 | S2 |
| REQ-10 | S1 | INV-2 | S3 |
| REQ-11 | S3 | INV-3 | S3 |
| REQ-12 | S3 | INV-4 | S1 |

Không còn mục nào chưa được phủ.

## Open questions

- **OQ-1 — Tiêu chí chấm của môn:** Có rubric hoặc đề bài không? Chủ: nhóm. Cần trước S1. Ảnh hưởng: thứ tự các phần, REQ-08, REQ-09.
- **OQ-2 — Cảnh dùng cho demo 3D:** Chọn cảnh nào (ví dụ job 2801)? Có được phép công bố point cloud đó không (dữ liệu nuScenes có điều khoản phi thương mại)? Chủ: nhóm. Cần trước S2. Chặn: REQ-02.
- **OQ-3 — Video demo:** Ai quay, quay tác vụ nào? Chủ: nhóm. Cần trước S3. Chặn: REQ-12.
- **OQ-4 — Thành viên:** Tên, MSSV và phần việc của từng người. Chủ: nhóm. Cần trước S1. Chặn: REQ-14.
- **OQ-5 — Tên môn học và lớp** ghi ở chân trang. Chủ: nhóm. Cần trước S1. **Đã đóng 2026-12-13:** không có môn học; chân trang chỉ ghi Nhóm T055.
- **OQ-6 — License của repo:** Repo chưa có license; có thêm trước khi công khai trang không? Chủ: nhóm. Không chặn REQ nào.
- **OQ-7 — Ảnh cho 13 tác vụ:** Nhóm có sẵn ảnh kết quả cho từng tác vụ chưa? Chủ: nhóm. Cần trước S1. Chặn: REQ-08.

**Cập nhật 2026-12-13** — đối chiếu repo temptool `7792bea` và thư mục `D:\demo 3D`; chi tiết và số liệu trong [`nguon-s3.md`](../nguon-s3.md).

| Câu hỏi | Trạng thái | Ghi chú |
|---|---|---|
| OQ-1 | Còn mở | Repo không có rubric hay đề bài, chỉ nhắc guideline tuần 2, tuần 3 và Day 11. |
| OQ-2 | Trả lời một phần | Demo S2 dùng job 34 (task D26-N53-P1-01, CVAT local). Dữ liệu tuần 3 là nuScenes, license CC BY-NC-SA 4.0: công bố được nếu phi thương mại, ghi nguồn, giữ cùng license. Chưa xác nhận job 34 có phải dữ liệu nuScenes không. |
| OQ-3 | Trả lời | Dùng `D:\demo 3D\demo.mp4` (27 giây, lidar3d trên nuScenes mini scene-0061). Video là bản render kết quả, không quay thao tác trên CVAT — mô tả trên trang phải nói đúng như vậy (xem REQ-12). |
| OQ-4 | Trả lời một phần | Tên và MSSV đã điền ở commit `dd5340f`. Repo chỉ có một tài khoản commit, nên phần việc từng người vẫn cần nhóm cung cấp. |
| OQ-5 | Đã đóng | Không có môn học; chân trang chỉ ghi Nhóm T055. |
| OQ-6 | Còn mở | Xác nhận repo chưa có file LICENSE. |
| OQ-7 | Trả lời một phần | Repo không có ảnh (thư mục `fixtures/` không được commit). Có ảnh cho `lidar3d` từ `D:\demo 3D` (`input.png`, `output.png`, `compare.png`); 12 tác vụ còn lại vẫn thiếu. |
