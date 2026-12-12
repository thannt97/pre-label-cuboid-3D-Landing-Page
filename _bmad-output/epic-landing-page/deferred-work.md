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
