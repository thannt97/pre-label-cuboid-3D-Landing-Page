---
title: 'Nguồn thông tin cho S3 — Bằng chứng kết quả'
created: '2026-12-13'
sources:
  - 'https://github.com/lto7777777/temptool @ 7792bea (README.md, UPDATE_LOG.md, requirements*.txt, tasks.json; đọc 2026-12-13)'
  - 'D:\demo 3D (S3.md, metrics.csv, demo.mp4, input/output/compare.png, demo.html, run.py, build.py, render.py; đọc 2026-12-13)'
---

# Nguồn thông tin cho S3

Ghi lại những gì đọc được từ repo tool và thư mục `D:\demo 3D`, để S3 lấy số liệu có nguồn (INV-2). Hai nguồn đo **khác nhau** về dữ liệu, trọng số và cách tính; khi đưa lên trang phải ghi tách riêng, không trộn số.

## 1. Repo temptool (commit `7792bea`, 2026-12-10)

### Thư viện

`requirements.txt`, đo trên Python 3.13, Windows 11:

| Nhóm | Gói (phiên bản đã chạy) |
|---|---|
| Ảnh, hình học | numpy 2.2.6, opencv-python 5.0, pillow 12.2, shapely 2.2, scipy 1.17 |
| Model | torch 2.6.0+cu124, transformers, ultralytics 8.4 (YOLO11), huggingface_hub, mediapipe 1.2, ai-edge-litert (tflite), onnxruntime 1.20 |
| CVAT | requests 2.32 |
| Tùy chọn `--lidar-review` | anthropic 2.14, pydantic 2.13 (`requirements-review.txt`; mỗi người tự nhập API key, tool không lưu) |
| Tùy chọn `--lidar-bevfusion` | spconv trong venv riêng `.venv-spconv`, cần GPU CUDA |

Model mặc định theo tác vụ (`tasks.json`): Mask2Former Swin-L Cityscapes (seg, segmask), YOLO11s + YOLO11n làm judge (bbox), YOLO11x-pose (pose, skeleton), MediaPipe face/hand landmarker (face, faceskel, hand), TwinLiteNet tflite (lane, drivable), mono3d YOLOX ONNX (cuboid3d), YOLO11n + ByteTrack (tracking), CenterPoint pillar 0.2 fine-tune single sweep + PointPillars FPN làm judge (lidar3d). CenterPoint/PointPillars viết lại bằng PyTorch thuần vì mmdetection3d không cài được.

### Mốc công việc (21 commit, một tác giả `lto7777777`)

| Ngày | Việc |
|---|---|
| 16–18/11 | Khung `auto-annotate`, guided mode, bbox, task faceskel, sublabel id thật, làm việc với job không bắt đầu từ frame 0 |
| 19–20/11 | Đẩy shape `source=manual` + ledger cục bộ, báo cáo phủ theo frame (`--report`), head-crop có cổng kiểm, demo đường Day 11 |
| 25–26/11 | Thêm `lidar3d`: track cuboid 3D cho job point cloud, review camera tùy chọn, ước lượng chuyển động xe, chặn đẩy vào job đã có dữ liệu, gộp box trùng |
| 01–03/12 | Mặc định CenterPoint fine-tune single sweep, ngưỡng điểm theo lớp; lidar3d đẩy `source=auto` |
| 10/12 | `--lidar-bevfusion` (mặc định tắt), `UPDATE_LOG.md`, thử toàn bộ trên CVAT local v2.82.0, quyết định để xe tải dài cho người gán |

### Số liệu dùng được cho bảng kết quả

- **Phủ 13 tác vụ:** bảng "Task coverage, honestly" trong README — mỗi tác vụ có model và mức đã kiểm (offline / đẩy lên CVAT local / đẩy lên job thật và đọc lại).
- **Regression offline:** `seg 162 | drivable 3 | lane 8 | bbox 52 | face 2 | hand 4 | pose 2 | cuboid3d 4 | tracking 10 | skeleton 2 | segmask 87 | faceskel 14 | lidar3d 73`.
- **lidar3d trên job 2801** (40 frame, 2 sequence): mặc định 73 track; bản 111 track đã đẩy lên job 2801 và đọc lại được 111 track, 914 shape. 94 track được chấm bằng mắt trên LiDAR + 6 camera.
- **CVAT local v2.82.0 (10/12):** mặc định 73 track / 620 shape đọc lại khớp ≤ 8 mm, 0,005 rad; `--lidar-bevfusion` 47 track, 325 keyframe, 449 box, khớp ≤ 7 mm. 680 test pass, 20 ca regression khớp. Chạy cả flag mất 20–32 s cho 40 frame.
- **nuScenes val, nửa test 75 cảnh:** mAP CenterPoint pillar (mặc định) 0,4624; voxel 0,075 0,5179; BEVFusion LiDAR-only 0,5469.
- **Thao tác sửa (nửa test):** vẽ tay từ đầu 31.643; tool mặc định 32.286; `--lidar-bevfusion` 28.928 (−10,4%). Đây là số thao tác tối thiểu tính bằng máy, **chưa có bài đo bấm giờ với người gán nhãn**.

### Số liệu 12 tác vụ còn lại (README, bảng "Task coverage, honestly")

| Tác vụ | Số liệu | Mẫu |
|---|---|---|
| seg | Đẩy lên job 1020 và đọc lại; rider/scooter lấy lớp theo detector; regression 162 | 70 ảnh (rider/scooter) |
| segmask | 86 mask, 15 lớp, CVAT tự giải mã lại khớp (regression 87) | 3 ảnh, CVAT local |
| bbox | 52 box, 16 cần xem lại, 15 trong số đó đúng | 3 ảnh |
| tracking | 10 định danh, đẩy CVAT local, xác minh qua export | 20 frame |
| pose | 0 trên ảnh đối chứng; khớp không thấy được để trống | regression 2 |
| skeleton | 2 người, 71% khớp thấy được, đẩy CVAT local | 4 ảnh |
| face | 478 điểm, 0 trên ảnh đối chứng | regression 2 |
| faceskel | 7 vùng, 50 điểm, lệch trung bình 6,9 px | 7 mặt tham chiếu job 2007 |
| hand | 4/5 bàn tay, 2 đánh dấu xem lại | 5 bàn tay |
| lane | 8 polyline bám vạch kẻ | 1 frame dashcam |
| drivable | 16,0% điểm ảnh | 1 frame dashcam |
| cuboid3d | Đẩy CVAT local, chỉ bố cục 2D | regression 4 |

Đăng nhập CVAT (README dòng 138–139): mật khẩu được hỏi qua dấu nhắc ẩn, dùng lại trong lượt chạy, không lưu.

### Lệnh chạy thử (README)

```bash
pip install -r requirements.txt
python annotate.py                       # guided mode
python annotate.py --tasks
python annotate.py --task lidar3d --job <job-id> --user <MSSV> --dry-run --stats
python annotate.py --task lidar3d --job <job-id> --user <MSSV> --push
python -m unittest test_geometry         # test offline
```

Theo INV-3, giữ placeholder `<job-id>`, `<MSSV>`.

### Giới hạn (README "Known gaps" + UPDATE_LOG)

- Face ra 478 điểm, handbook cần 98; mặt nhỏ không tìm được.
- Lane chỉ có hình học, không đoán được loại vạch (`--lane-label` bắt buộc).
- `cuboid3d` chỉ làm bố cục 2D; `--hfov` là ước đoán.
- Mảnh seg nhỏ khoảng một nửa sai, không tín hiệu nào tách được.
- Phản chiếu trên kính có thể thành vạch kẻ làn giả.
- Xe tải dài 10–15 m: tool để người gán vẽ (quyết định 10/12).
- Trọng số fine-tune từ nuScenes là phi thương mại, không đưa vào git (khớp INV-1).

### Không có trong repo

Rubric môn (OQ-1), video (OQ-3), phần việc từng người (OQ-4 — chỉ một tài khoản commit), tên môn/lớp (OQ-5), file LICENSE (OQ-6), ảnh 13 tác vụ (OQ-7 — `fixtures/` không được commit).

## 2. Thư mục `D:\demo 3D` (đánh giá lidar3d trên nuScenes mini)

### Tệp

| Tệp | Nội dung | Dùng cho S3 |
|---|---|---|
| `demo.mp4` | Video 27 giây, 20,8 MB, 1440×810, 8 fps: điểm gốc (0–2,5 s) → dự đoán (2,5–5) → đối chiếu nhãn chuẩn (5–7,5) → phát 39 khung (7,5–27) | Phần Video demo (REQ-12) |
| `input.png`, `output.png`, `compare.png` | Khung đầu scene-0061: chỉ điểm / dự đoán / đối chiếu (hộp xanh dự đoán, cam đứt nhãn chuẩn) | Ảnh minh họa, poster video |
| `metrics.csv` | Bảng 10 cảnh + Total | Bảng kết quả (REQ-09) |
| `S3.md` | Báo cáo đầy đủ: bảng, cách tính, lệnh chạy, giới hạn | Văn bản nguồn |
| `demo.html` (12 MB), `viewer.html` | Viewer canvas tự viết, nhúng scene-0061 | Không cần — trang đã có demo Three.js |
| `run.py`, `build.py`, `render.py` | Chạy model, tính bảng, quay video | Lệnh chạy thử tái lập |
| `results.json` (6,4 MB) | Dự đoán + nhãn chuẩn 404 khung | Không đưa lên trang |

### Thiết lập đo

temptool `7792bea` · CenterPoint pillar 0,2 m, **trọng số công khai của OpenMMLab** (không phải bản fine-tune) · nuScenes v1.0-mini, 10 cảnh, 404 khung keyframe · một lượt quét LIDAR_TOP mỗi khung · ngưỡng điểm 0,30 sau circle NMS · GPU RTX 3050. Ghép dự đoán với nhãn chuẩn cùng lớp nếu tâm XY cách ≤ 2 m.

### Kết quả (nhóm tự đo)

| Scene | Frames | GT | Output | TP | FP | FN | Precision (%) | Recall (%) | F1 (%) | Median (ms) |
|---|---|---|---|---|---|---|---|---|---|---|
| scene-0061 | 39 | 3333 | 2675 | 1847 | 828 | 1486 | 69,05 | 55,42 | 61,48 | 56,7 |
| scene-0103 | 40 | 1754 | 1920 | 1170 | 750 | 584 | 60,94 | 66,70 | 63,69 | 55,6 |
| scene-0553 | 41 | 1288 | 1320 | 831 | 489 | 457 | 62,95 | 64,52 | 63,73 | 55,3 |
| scene-0655 | 41 | 1720 | 1738 | 1191 | 547 | 529 | 68,53 | 69,24 | 68,88 | 57,1 |
| scene-0757 | 41 | 531 | 854 | 378 | 476 | 153 | 44,26 | 71,19 | 54,58 | 54,8 |
| scene-0796 | 40 | 513 | 673 | 270 | 403 | 243 | 40,12 | 52,63 | 45,53 | 57,2 |
| scene-0916 | 41 | 1964 | 2068 | 1439 | 629 | 525 | 69,58 | 73,27 | 71,38 | 57,2 |
| scene-1077 | 41 | 609 | 720 | 391 | 329 | 218 | 54,31 | 64,20 | 58,84 | 57,2 |
| scene-1094 | 40 | 1548 | 1922 | 1076 | 846 | 472 | 55,98 | 69,51 | 62,02 | 58,3 |
| scene-1100 | 40 | 844 | 1071 | 621 | 450 | 223 | 57,98 | 73,58 | 64,86 | 60,3 |
| **Tổng** | **404** | **14104** | **14961** | **9214** | **5747** | **4890** | **61,59** | **65,33** | **63,40** | **56,6** |

### Lệnh tái lập (PowerShell, Python 3.13)

```powershell
git clone https://github.com/lto7777777/temptool.git
git -C temptool checkout 7792bea
python -m pip install numpy scipy torch playwright pillow imageio-ffmpeg
$data = "$HOME/datasets/nuscenes-mini"
python run.py "$data"
python build.py "$data"
python render.py
```

### Giới hạn (theo S3.md)

- nuScenes mini có thể trùng dữ liệu huấn luyện; chưa chứng minh tổng quát trên tập độc lập.
- Chỉ ghép theo tâm XY; chưa đánh giá độ cao, kích thước, yaw, IoU 3D; không quy đổi ra mAP/NDS chính thức.
- Trọng số công khai học trên 10 lượt quét, lần thử dùng 1 lượt; chỉ chạy CenterPoint, chưa có PointPillars kiểm chéo, liên kết track hay đồng bộ CVAT.
- Một vật thể được đếm ở nhiều khung. Demo chỉ nhúng scene-0061.
- Dữ liệu nuScenes chỉ dùng phi thương mại.

## 3. Điểm cần lưu ý khi làm S3

1. **Video không quay trên CVAT.** REQ-12 ghi "video quay tool chạy trên CVAT", còn `demo.mp4` là bản render kết quả trong viewer. Trang phải mô tả đúng ("video kết quả lidar3d trên nuScenes mini"), hoặc sửa REQ-12 cho khớp.
2. **Video 20,8 MB.** Phục vụ tĩnh được (Cloudflare giới hạn 25 MiB mỗi file), nhưng nặng cho KR-2. Nên dùng `preload="none"` + poster `compare.png`, hoặc nén lại / đưa lên YouTube như Seam đã dự kiến.
3. **Hai bộ số khác nhau.** Bộ repo (job 2801, trọng số fine-tune, mAP nuScenes val) và bộ `D:\demo 3D` (nuScenes mini, trọng số công khai, ghép tâm XY). Mỗi dòng bảng phải ghi rõ nguồn, kích thước mẫu và "nhóm tự đo" (INV-2).
4. **UJ-1 bước 4** lấy ví dụ "111 track, 914 cuboid" — đó là bản cũ đã đẩy lên job 2801; mặc định hiện tại là 73 track.
5. **Ghi nguồn nuScenes** (CC BY-NC-SA 4.0, phi thương mại) trên trang, cạnh demo 3D / video.
