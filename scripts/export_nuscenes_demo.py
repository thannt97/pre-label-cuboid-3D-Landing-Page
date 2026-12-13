"""Xuất dữ liệu demo 3D từ đánh giá nuScenes mini (scene-0061) — chỉ dùng kết quả thật, không tính lại.

Đầu vào: demo.html do scripts/eval-nuscenes-mini/build.py tạo ra. File này đã nhúng, cho từng
khung của scene-0061, point cloud LIDAR_TOP (Int16, cm), nhãn chuẩn nuScenes (`gt`) và dự đoán
của lidar3d (`pred`, CenterPoint trọng số công khai, ngưỡng điểm 0,30).

Ví dụ:
  python scripts/export_nuscenes_demo.py "D:/demo 3D/demo.html"

Đầu ra trong public/demo/ (cùng định dạng LidarDemo.ts đọc):
  points.bin        Uint32 số frame, Uint32 số điểm mỗi frame, rồi Int16 x,y,z (cm) liên tiếp
  boxes-gt.json     nhãn chuẩn nuScenes theo từng khung
  boxes-tool.json   output lidar3d theo từng khung
  preview.png       ảnh nhìn từ trên xuống của khung đầu, vẽ cuboid output
"""

from __future__ import annotations

import base64
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import export_demo  # noqa: E402  (dùng lại downsample, write_preview)

OUT_DIR = export_demo.OUT_DIR
SCENE = "scene-0061"
POINTS_PER_FRAME = 12_000
MAX_RANGE_M = 60.0


def load_frames(html_path: Path) -> list[dict]:
    text = html_path.read_text(encoding="utf-8")
    start = text.find('[{"scene"')
    if start < 0:
        sys.exit(f"Không tìm thấy dữ liệu nhúng trong {html_path}")
    data, _ = json.JSONDecoder().raw_decode(text, start)
    frames = [f for f in data if f["scene"] == SCENE]
    if not frames:
        sys.exit(f"{html_path} không có {SCENE}")
    return sorted(frames, key=lambda f: f["time"])


def to_box(b: dict, i: int) -> dict:
    return {
        "track": f"b{i}",  # mỗi khung tính riêng, không có định danh track
        "label": b["label"],
        "c": [round(v, 3) for v in b["centre"]],
        "r": round(b["yaw"], 4),
        "s": [round(v, 3) for v in b["size"]],
    }


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    frames = load_frames(Path(sys.argv[1]))
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    clouds = []
    for f in frames:
        pts = np.frombuffer(base64.b64decode(f["points"]), dtype="<i2").reshape(-1, 3).astype(np.float32) / 100
        pts = pts[np.hypot(pts[:, 0], pts[:, 1]) <= MAX_RANGE_M]
        clouds.append(export_demo.downsample(pts, POINTS_PER_FRAME))

    header = np.array([len(clouds), *[len(c) for c in clouds]], dtype="<u4")
    body = np.concatenate([np.clip(np.round(c * 100), -32768, 32767).astype("<i2").ravel() for c in clouds])
    (OUT_DIR / "points.bin").write_bytes(header.tobytes() + body.tobytes())

    for layer, key in (("gt", "gt"), ("tool", "pred")):
        out = {
            "source": layer,
            "frameCount": len(frames),
            "frames": [[to_box(b, i) for i, b in enumerate(f[key])] for f in frames],
        }
        (OUT_DIR / f"boxes-{layer}.json").write_text(
            json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
        )

    tool_first = [to_box(b, i) for i, b in enumerate(frames[0]["pred"])]
    export_demo.write_preview(clouds[0], tool_first, OUT_DIR / "preview.png")

    n_gt = sum(len(f["gt"]) for f in frames)
    n_pred = sum(len(f["pred"]) for f in frames)
    print(f"{SCENE}: {len(frames)} khung, {n_gt} nhãn chuẩn, {n_pred} cuboid output -> {OUT_DIR}")


if __name__ == "__main__":
    main()
