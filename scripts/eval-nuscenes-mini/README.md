# Đánh giá lidar3d trên nuScenes mini

Script tái lập bảng "Đánh giá nuScenes mini" và video trên trang (phần `#ket-qua`, `#video-demo`). Chép nguyên từ gói đánh giá S3 của nhóm (nhóm tự đo).

- Tool: [temptool](https://github.com/lto7777777/temptool) @ `7792bea`, tác vụ `lidar3d`.
- Model: CenterPoint pillar 0,2 m với **trọng số công khai của OpenMMLab** — `run.py` tải từ `lidar3d.WEIGHTS_URL` và `lidar3d.py` kiểm tra SHA-256. Không dùng và không kèm trọng số đã fine-tune.
- Dữ liệu: nuScenes v1.0-mini (10 cảnh, 404 khung keyframe, một lượt quét LIDAR_TOP mỗi khung). License CC BY-NC-SA 4.0, chỉ dùng phi thương mại; tự tải từ trang nuScenes.

## Tệp

| Tệp | Việc |
|---|---|
| `run.py` | Chạy model trên 404 khung, ghi `results.json` (dự đoán + nhãn chuẩn + thời gian) |
| `build.py` | Ghép dự đoán với nhãn chuẩn (cùng lớp, tâm XY ≤ 2 m), ghi `metrics.csv`, `S3.md` (từ `report.md`) và `demo.html` (từ `viewer.html`) |
| `render.py` | Mở `demo.html` bằng Chrome headless, chụp `input/output/compare.png` và quay `demo.mp4` |
| `report.md`, `viewer.html` | Khuôn cho `build.py` |

## Chạy (PowerShell, Python 3.13)

Chạy trong thư mục này. Có thể chạy CPU; `render.py` cần Chrome.

```powershell
git clone https://github.com/lto7777777/temptool.git
git -C temptool checkout 7792bea
python -m pip install numpy scipy torch playwright pillow imageio-ffmpeg
$data = "$HOME/datasets/nuscenes-mini"
python run.py "$data"
python build.py "$data"
python render.py
```

Đầu ra (`results.json`, `metrics.csv`, `demo.mp4`, ảnh, trọng số tải về) đã nằm trong `.gitignore`. Trang dùng bản đã chép sẵn trong `public/s3/`.
