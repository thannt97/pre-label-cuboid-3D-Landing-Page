<!-- bmad:context -->
<!-- Verified 2026-12-12 against 732e6fe. Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## pre-label-cuboid-3D-Landing-Page

Trang web giới thiệu một công cụ gán nhãn tự động cuboid 3D. Stack đã chọn: Astro + TypeScript + Tailwind CSS, demo 3D bằng Three.js, deploy tĩnh lên Cloudflare Pages. Tài liệu kế hoạch BMad nằm trong `_bmad-output/`.

## Policy

- Giao tiếp với người dùng và viết mọi tài liệu, artifact bằng tiếng Việt; giữ nguyên code, định danh, đường dẫn và lệnh.
- Không tự commit Git; luôn hỏi và chờ người dùng đồng ý trước mỗi commit.

## Running and verifying

- TODO: dự án chưa khởi tạo — dùng pnpm cho mọi lệnh (không dùng npm/yarn); lệnh dev/build/check sẽ được xác minh và ghi lại sau khi có `package.json`.

## Conventions that differ from defaults

- Giữ trang ở dạng static output (không thêm SSR adapter) để deploy thẳng lên Cloudflare Pages.
- Chỉ nạp Three.js trong component demo 3D có `client:*` directive (ưu tiên `client:visible`); không import Three.js vào layout hay component dùng chung, để phần còn lại của trang không phải tải JavaScript.

<!-- /bmad:context -->
