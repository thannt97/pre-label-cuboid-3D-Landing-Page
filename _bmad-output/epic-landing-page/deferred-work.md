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
