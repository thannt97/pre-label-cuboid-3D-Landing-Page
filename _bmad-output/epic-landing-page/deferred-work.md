# Deferred work

- source_plan: `_bmad-output/epic-landing-page/plan-s1-trang-noi-dung.md`
  summary: Deploy trang lên Cloudflare Pages (build `pnpm build`, output `dist`) — phần deploy của S1 trong PRD.
  evidence: PRD ghi kết quả S1 gồm deploy; cần tài khoản Cloudflare của người dùng nên chưa làm.
- source_plan: `_bmad-output/epic-landing-page/plan-s1-trang-noi-dung.md`
  summary: Kiểm tra Cloudflare Pages cài đúng pnpm 12.29.0 theo `packageManager` và đọc được `pnpm-lock.yaml`.
  evidence: Chưa xác minh được (maybe-false, medium nếu đúng); lần build đầu trên Cloudflare sẽ cho biết.
- source_plan: `_bmad-output/epic-landing-page/plan-s1-trang-noi-dung.md`
  summary: Cập nhật mục "Running and verifying" trong `AGENTS.md` với lệnh `pnpm dev/build/check` đã xác minh.
  evidence: `package.json` đã có scripts nhưng `AGENTS.md` vẫn ghi TODO; chạy `bmad-project-context` refresh.
- source_plan: `_bmad-output/epic-landing-page/plan-s2-demo-3d.md`
  summary: Sửa câu quy ước Three.js trong `AGENTS.md` cho khớp cách làm thực tế (script Astro + IntersectionObserver, nạp động khi khung demo gần màn hình) thay vì chỉ ghi `client:*`.
  evidence: Review S2 phát hiện chữ trong AGENTS.md ghi `client:*` trong khi demo dùng `<script>`; mục đích quy ước vẫn được giữ.
- source_plan: `_bmad-output/epic-landing-page/plan-s2-demo-3d.md`
  summary: Nạp lớp "Output auto-annotate" khi người dùng gửi id job đã chạy tool — chạy `python scripts/export_demo.py --job <id> --layer tool`.
  evidence: Người dùng chọn phương án hai lớp; lớp tool chưa có dữ liệu.
- source_plan: `_bmad-output/epic-landing-page/plan-s3-bang-chung-ket-qua.md`
  summary: Đo KR-1 (REQ-18) — thử trang với 2 người chưa biết tool, bấm giờ trả lời đúng 3 câu kiểm tra, ghi kết quả.
  evidence: Cần người thật; plan S3 cấm bịa số đo.
- source_plan: `_bmad-output/epic-landing-page/plan-s3-bang-chung-ket-qua.md`
  summary: Đo KR-2 (REQ-17) — chạy Lighthouse mobile trên bản deploy Cloudflare Pages và ghi điểm Performance.
  evidence: Cần bản deploy; plan S3 không deploy, không chạy Lighthouse.
- source_plan: `_bmad-output/epic-landing-page/plan-s3-bang-chung-ket-qua.md`
  summary: Nén `public/s3/demo.mp4` (20,8 MB, crf 17) hoặc chuyển lên YouTube nếu KR-2 hay dung lượng deploy cần.
  evidence: Đang dưới giới hạn 25 MiB/file của Cloudflare và tải lười (`preload="none"`), nhưng nặng khi người xem bấm phát.
- source_plan: `_bmad-output/epic-landing-page/plan-s3-bang-chung-ket-qua.md`
  summary: Ảnh kết quả cho 12 tác vụ còn lại (OQ-7) — thêm vào `public/` và trường `image` trong `src/data/site.ts`.
  evidence: Repo temptool không commit `fixtures/`; S3 chỉ có ảnh cho `lidar3d`.
- source_plan: `_bmad-output/epic-landing-page/plan-s3-bang-chung-ket-qua.md`
  summary: Để repo `thannt97/pre-label-cuboid-3D-Landing-Page` ở chế độ public (hoặc đổi `siteRepoUrl`) để lệnh tái lập nuScenes mini trên trang chạy được với người ngoài.
  evidence: Lệnh "Tái lập đánh giá nuScenes mini" clone repo này; repo private thì `git clone` thất bại.
- source_plan: none
  summary: Mục "nạp lớp Output auto-annotate cho job 34" đã được thay bằng demo nuScenes mini scene-0061 (`scripts/export_nuscenes_demo.py`); `scripts/export_demo.py --layer manual` giờ ghi `boxes-manual.json` mà demo không còn đọc — xóa hoặc cập nhật script nếu quay lại dùng CVAT.
  evidence: Demo đọc `boxes-gt.json` và `boxes-tool.json`; người dùng chọn cách 2 (dùng kết quả thật có sẵn) thay vì chạy lidar3d trên job 34.
- source_plan: none
  summary: Mục "ảnh cho 12 tác vụ còn lại (OQ-7)" không còn cần — trang chỉ giới thiệu tác vụ pre-label cuboid 3D (REQ-08 cập nhật 2026-12-13).
  evidence: Người dùng yêu cầu phần tác vụ chỉ gồm pre-label 3D.
