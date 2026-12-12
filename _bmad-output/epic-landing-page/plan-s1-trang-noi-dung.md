---
title: 'S1 — Trang nội dung hoàn chỉnh'
type: feature
ticket: ''
created: '2026-12-12'
status: built
baseline_revision: 'db85b17d7aeb8f7cdd315e8de69536c5f21120b2'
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

**Traces:** REQ-01, REQ-08, REQ-10, REQ-13, REQ-14, REQ-15, REQ-19, INV-4

**Problem:** Repo chưa có code; giảng viên chưa có trang nào để xem tool `auto-annotate` làm gì.

**Approach:** Khởi tạo dự án Astro + TypeScript + Tailwind CSS v4 (pnpm, static output) và dựng toàn bộ các phần tĩnh của trang theo thứ tự trong PRD, chừa sẵn vị trí cho demo 3D (S2) và các phần bằng chứng (S3).

**Success signal:** `pnpm build` tạo `dist/` tĩnh chạy được không cần server; trang hiển thị đủ các phần, không cuộn ngang ở 360 px và 1920 px.

## Boundaries & Constraints

**Always:**
- INV-4: trang hoạt động đầy đủ khi chỉ phục vụ dưới dạng file tĩnh — `output: 'static'`, không SSR adapter.
- INV-3: không đưa API key, mật khẩu, địa chỉ CVAT riêng hoặc MSSV đăng nhập vào trang.
- Toàn bộ nội dung hiển thị bằng tiếng Việt (REQ-19).
- Thông tin chưa có (thành viên, ảnh 13 tác vụ, tên môn) dùng placeholder có chữ "Đang cập nhật" dễ nhận ra, gom trong một file dữ liệu để thay sau.

**Never:**
- Không cài Three.js hay viết demo 3D — thuộc S2; chỉ chừa khung `#demo-3d` với ảnh/khung xem trước.
- Không viết bảng kết quả, video, lệnh chạy thử, phần Giới hạn — thuộc S3; chỉ chừa section có tiêu đề và ghi chú "Đang cập nhật".
- Không thêm backend, form, analytics hay font/CDN bên ngoài.
- Không tự commit.

**Decisions:**
- pnpm được cài toàn cục (`npm install -g pnpm`); mọi lệnh dùng `pnpm` trực tiếp.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-01 | Mở trang | Desktop 1440 px | Màn hình đầu có tên tool, câu mô tả, khung demo 3D, nút GitHub | No error expected |
| REQ-08 | Lưới tác vụ | Dữ liệu 13 tác vụ | Hiện đúng 13 thẻ, mỗi thẻ có tên, mô tả, ảnh (placeholder) | Thiếu ảnh → khung placeholder có nhãn tên tác vụ |
| REQ-15 | Màn hẹp | Chiều rộng 360 px | Bố cục một cột, không cuộn ngang | No error expected |
| REQ-15 | Màn rộng | Chiều rộng 1920 px | Nội dung giới hạn chiều rộng, căn giữa | No error expected |
| REQ-13 | Liên kết GitHub | Bấm nút ở hero và footer | Mở `https://github.com/lto7777777/temptool` | No error expected |
| INV-4 | Build tĩnh | `pnpm build` | `dist/index.html` đầy đủ nội dung, không cần server | Build lỗi → sửa trước khi xong |

</frozen-after-approval>

## Code Map

Repo greenfield — chưa có code. Chỉ có: `AGENTS.md` (policy, stack, quy ước static + Three.js chỉ trong component demo), `CLAUDE.md` (`@AGENTS.md`), `.claude/`, `_bmad/`, `_bmad-output/` — không sửa các thư mục này.

Môi trường: Node v26.13.0 có sẵn; pnpm đã cài toàn cục. Phiên bản mới nhất: `astro` 7.5.1, `tailwindcss` / `@tailwindcss/vite` 4.3.5.

Nội dung 13 tác vụ lấy từ README repo temptool (`seg`, `bbox`, `pose`, `face`, `hand`, `lane`, `drivable`, `cuboid3d`, `tracking`, `skeleton`, `segmask`, `faceskel`, `lidar3d`).

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `pnpm-lock.yaml` -- tạo dự án với `astro`, `tailwindcss`, `@tailwindcss/vite`, `@astrojs/check`, `typescript`; scripts `dev`, `build`, `preview`, `check`; `packageManager` ghi phiên bản pnpm -- nền dự án
- [x] `astro.config.mjs` -- `output: 'static'`, plugin Tailwind qua Vite, `site` để trống -- INV-4
- [x] `tsconfig.json` -- kế thừa `astro/tsconfigs/strict` -- TypeScript
- [x] `.gitignore`, `.node-version` (`22`) -- bỏ `node_modules`, `dist`, `.astro`; Cloudflare Pages build bằng Node 22
- [x] `src/styles/global.css` -- `@import "tailwindcss"` và token màu -- giao diện
- [x] `src/data/site.ts` -- hằng số: tên tool, mô tả, URL GitHub, 13 tác vụ, bước quy trình, thành viên và tên môn (placeholder) -- một chỗ để sửa nội dung
- [x] `src/layouts/Base.astro` -- `<html lang="vi">`, meta, viewport, title -- REQ-19
- [x] `src/components/Hero.astro` -- tên, mô tả, nút GitHub, khung `#demo-3d` chừa cho S2 -- REQ-01, REQ-13
- [x] `src/components/HowItWorks.astro` -- sơ đồ 4 bước bằng HTML/CSS -- REQ-10
- [x] `src/components/Tasks.astro` -- lưới 13 thẻ, `lidar3d` được nhấn mạnh -- REQ-08
- [x] `src/components/Placeholder.astro` -- section có tiêu đề + "Đang cập nhật" cho Kết quả, Video demo, Chạy thử, Giới hạn -- chừa chỗ S3
- [x] `src/components/Team.astro` -- thẻ thành viên (tên, MSSV, phần việc) từ `site.ts` -- REQ-14
- [x] `src/components/Footer.astro` -- GitHub, tên môn -- REQ-13
- [x] `src/pages/index.astro` -- ghép các phần theo thứ tự PRD -- REQ-01..REQ-19
- [x] `public/favicon.svg` -- icon đơn giản hình cuboid

**Acceptance Criteria:**
- REQ-01: WHEN trang mở ở 1440×900, the trang shall hiển thị tên tool, câu mô tả, khung demo 3D và nút GitHub mà không cần cuộn.
- REQ-08: The trang shall hiển thị đúng 13 thẻ tác vụ.
- REQ-10: The trang shall hiển thị sơ đồ 4 bước: job CVAT → tool tạo bản nháp → người duyệt và sửa → đẩy lại CVAT.
- REQ-14: The trang shall hiển thị phần nhóm với tên, MSSV và phần việc của từng thành viên.
- REQ-15: WHILE chiều rộng cửa sổ từ 360 px đến 1920 px, the trang shall không có thanh cuộn ngang.
- REQ-19: The trang shall có `lang="vi"` và toàn bộ chữ hiển thị bằng tiếng Việt.
- INV-4: WHEN `pnpm build` chạy, the build shall tạo `dist/index.html` tĩnh đầy đủ nội dung.

## Implementation Notes

- Đã tạo đủ các file trong Execution. Tất cả task đã xong.
- `typescript` được ghim `^6` vì `@astrojs/check` 0.9.12 chưa hỗ trợ TypeScript 7. pnpm cài `astro` 7.5.0 thay vì 7.5.1; khác biệt không ảnh hưởng.
- `body` có `overflow-x-hidden` làm lớp an toàn; kiểm tra chiều rộng được chạy khi đã gỡ lớp này.
- Kiểm tra ma trận I/O: dự án chưa có test harness. Các dòng REQ-01, REQ-08, REQ-13, REQ-15 được kiểm bằng script Chrome headless chạy một lần trên `dist` (360/1440/1920 px: không tràn ngang, 13 thẻ, hero và nút GitHub nằm trong 900 px đầu, link GitHub đúng). INV-4 được kiểm bằng `pnpm build`. Script không lưu vào repo.
- Chưa làm: deploy Cloudflare Pages và cập nhật mục lệnh trong `AGENTS.md` (không nằm trong task của plan).

## Plan Change Log

## Review Triage Log

**Lượt 1 (quick):** high 0 · medium 2 · low 2 · false 1 · maybe-false 1 · patch 3 · defer 3 · reject 1.

| # | Phát hiện | Verdict | Route | Bằng chứng / xử lý |
|---|---|---|---|---|
| 1 | `.node-version` = `22` thấp hơn `engines.node >=22.23.4` của astro | medium | patch | Đã xác nhận trong `node_modules/astro/package.json`. Ghim `.node-version` = `22.24.0` (bản 22 mới nhất). |
| 2 | Cloudflare Pages có thể dùng pnpm khác, không đọc được lockfile mới | maybe-false (medium nếu đúng) | defer | Chưa deploy nên không kiểm được; sẽ rõ ở lần build đầu trên Cloudflare. |
| 3 | PRD ghi S1 gồm deploy Cloudflare Pages, plan không có task deploy | medium | defer | Deploy cần tài khoản Cloudflare của người dùng, không tạo thay đổi code; chuyển cho người dùng làm và ghi vào deferred-work. |
| 4 | Mục "Running and verifying" trong `AGENTS.md` còn TODO dù đã có `package.json` | low | defer | Đúng; sửa file ngữ cảnh agent → defer, cập nhật bằng `bmad-project-context` refresh. |
| 5 | Checkbox Execution trong plan chưa tick | false | reject | Chỉ về file plan, không có lỗi trong code. |
| 6 | `overflow-x-hidden` trên `body` che giấu tràn ngang (REQ-15) | low | patch | Lớp này che lỗi tràn ngang thay vì để lộ ra; kiểm tra lúc triển khai đã chạy khi gỡ lớp này và không thấy tràn. Đã gỡ khỏi `Base.astro`. |
| 7 | `.gitignore` lặp `node_modules` | low | patch | Đã xóa dòng lặp. |

Sau khi sửa: `pnpm check` 0 lỗi, `pnpm build` thành công, 13 thẻ `data-task`.

## Design Notes

- **Thứ tự section** (PRD, Product specifics): Hero (có demo) → Cách hoạt động → 13 tác vụ → Kết quả* → Video demo* → Chạy thử* → Giới hạn* → Nhóm → Footer. (*) = placeholder cho S3.
- **Giao diện tạm** (chưa có thiết kế từ Sally): nền tối kiểu công cụ kỹ thuật (slate-950), màu nhấn cyan cho cuboid/LiDAR, font hệ thống, `max-w-6xl` căn giữa, lưới tác vụ 1 → 2 → 3 cột theo breakpoint. Dễ thay khi có thiết kế.
- **Khung demo 3D**: `<div id="demo-3d">` tỉ lệ 16:9 với nền lưới và chữ "Demo 3D LiDAR — đang cập nhật"; S2 thay nội dung bên trong bằng component Three.js có `client:visible`.
- **Không tách component quá nhỏ**: một component cho mỗi section; dữ liệu lặp (tác vụ, thành viên) nằm trong `site.ts`.

## Verification

**Commands:**
- `pnpm check` -- expected: 0 errors
- `pnpm build` -- expected: thành công, có `dist/index.html`
- `grep -o 'data-task="[^"]*"' dist/index.html | wc -l` -- expected: 13 (Astro nén HTML thành một dòng nên `grep -c` chỉ đếm được 1)

**Manual checks (if no CLI):**
- `pnpm dev`, mở trang ở 360 px và 1920 px: không cuộn ngang, đủ các section theo thứ tự.
