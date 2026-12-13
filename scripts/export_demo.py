"""Xuất một job CVAT 3D thành dữ liệu nhẹ cho demo 3D trên trang.

Chỉ đọc từ CVAT, không ghi gì vào CVAT. Thông tin đăng nhập lấy từ biến môi trường:
  CVAT_URL (mặc định http://localhost:8080), CVAT_USER, CVAT_PASSWORD

Ví dụ:
  python scripts/export_demo.py --job 34 --layer manual   # point cloud + nhãn vẽ tay + ảnh preview
  python scripts/export_demo.py --job <id> --layer tool   # chỉ cuboid output của auto-annotate

Đầu ra trong public/demo/:
  points.bin          Uint32 số frame, Uint32 số điểm mỗi frame, rồi Int16 x,y,z (cm) liên tiếp
  boxes-<layer>.json  cuboid đã nội suy theo từng frame
  preview.png         ảnh nhìn từ trên xuống của frame 0 (chỉ với --layer manual)
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import math
import os
import sys
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "demo"
POINTS_PER_FRAME = 20_000
LABEL_COLORS = {
    "Car": (34, 211, 238),
    "Van": (167, 139, 250),
    "Truck": (245, 158, 11),
    "Pedestrian": (244, 114, 182),
    "Cyclist": (74, 222, 128),
    # Nhãn nuScenes (scripts/export_nuscenes_demo.py)
    "car": (34, 211, 238),
    "truck": (245, 158, 11),
    "bus": (251, 146, 60),
    "trailer": (234, 179, 8),
    "construction_vehicle": (250, 204, 21),
    "pedestrian": (244, 114, 182),
    "motorcycle": (74, 222, 128),
    "bicycle": (134, 239, 172),
    "barrier": (148, 163, 184),
    "traffic_cone": (248, 113, 113),
}
DEFAULT_COLOR = (226, 232, 240)


class Cvat:
    def __init__(self) -> None:
        self.base = os.environ.get("CVAT_URL", "http://localhost:8080").rstrip("/")
        user = os.environ.get("CVAT_USER")
        password = os.environ.get("CVAT_PASSWORD")
        if not user or not password:
            sys.exit("Thiếu biến môi trường CVAT_USER hoặc CVAT_PASSWORD.")
        token = base64.b64encode(f"{user}:{password}".encode()).decode()
        self.headers = {"Authorization": f"Basic {token}"}

    def get(self, path: str) -> bytes:
        req = urllib.request.Request(self.base + path, headers=self.headers)
        with urllib.request.urlopen(req, timeout=120) as resp:
            return resp.read()

    def json(self, path: str):
        return json.loads(self.get(path))


def read_pcd(raw: bytes) -> np.ndarray:
    """Đọc PCD binary có FIELDS x y z intensity (float32), trả về mảng (N, 3)."""
    marker = b"DATA binary\n"
    start = raw.index(marker) + len(marker)
    header = raw[:start].decode("ascii", errors="replace")
    fields = next(line.split()[1:] for line in header.splitlines() if line.startswith("FIELDS"))
    data = np.frombuffer(raw[start:], dtype="<f4").reshape(-1, len(fields))
    return data[:, [fields.index("x"), fields.index("y"), fields.index("z")]]


def fetch_frames(cvat: Cvat, job: int) -> list[np.ndarray]:
    meta = cvat.json(f"/api/jobs/{job}/data/meta")
    size = int(meta["size"])
    chunk_size = int(meta["chunk_size"])
    frames: list[np.ndarray] = []
    for index in range(math.ceil(size / chunk_size)):
        blob = cvat.get(f"/api/jobs/{job}/data?type=chunk&index={index}&quality=original")
        with zipfile.ZipFile(io.BytesIO(blob)) as zf:
            for name in sorted(n for n in zf.namelist() if n.endswith(".pcd")):
                frames.append(read_pcd(zf.read(name)))
    return frames[:size]


def downsample(points: np.ndarray, n: int) -> np.ndarray:
    points = points[np.isfinite(points).all(axis=1)]
    if len(points) <= n:
        return points
    idx = np.linspace(0, len(points) - 1, n).round().astype(int)
    return points[idx]


def box_from_points(p: list[float]) -> dict:
    # CVAT 3D: [x, y, z, rx, ry, rz, sx, sy, sz, ...] — tâm, góc quay (rad), kích thước đầy đủ.
    return {"c": [p[0], p[1], p[2]], "r": p[5], "s": [p[6], p[7], p[8]]}


def lerp_box(a: dict, b: dict, t: float) -> dict:
    mix = lambda u, v: [x + (y - x) * t for x, y in zip(u, v)]  # noqa: E731
    # Nội suy góc theo đường ngắn nhất, để 3.10 → −3.10 không quay vòng qua 0.
    dr = (b["r"] - a["r"] + math.pi) % (2 * math.pi) - math.pi
    return {"c": mix(a["c"], b["c"]), "r": a["r"] + dr * t, "s": mix(a["s"], b["s"])}


def rounded(box: dict) -> dict:
    return {"c": [round(v, 3) for v in box["c"]], "r": round(box["r"], 4), "s": [round(v, 3) for v in box["s"]]}


def boxes_per_frame(ann: dict, labels: dict[int, str], size: int) -> list[list[dict]]:
    frames: list[list[dict]] = [[] for _ in range(size)]

    for shape in ann.get("shapes", []):
        if shape["type"] == "cuboid" and 0 <= shape["frame"] < size:
            frames[shape["frame"]].append(
                {"track": f"s{shape['id']}", "label": labels.get(shape["label_id"], "?"), **rounded(box_from_points(shape["points"]))}
            )

    for track in ann.get("tracks", []):
        keys = sorted((s for s in track["shapes"] if s["type"] == "cuboid"), key=lambda s: s["frame"])
        label = labels.get(track["label_id"], "?")
        for f in range(size):
            prev = next((k for k in reversed(keys) if k["frame"] <= f), None)
            if prev is None or prev["outside"]:
                continue
            nxt = next((k for k in keys if k["frame"] > f), None)
            box = box_from_points(prev["points"])
            if nxt is not None and not nxt["outside"] and f != prev["frame"]:
                t = (f - prev["frame"]) / (nxt["frame"] - prev["frame"])
                box = lerp_box(box, box_from_points(nxt["points"]), t)
            frames[f].append({"track": f"t{track['id']}", "label": label, **rounded(box)})

    return frames


def write_points(frames: list[np.ndarray]) -> None:
    sampled = [downsample(f, POINTS_PER_FRAME) for f in frames]
    header = np.array([len(sampled), *[len(f) for f in sampled]], dtype="<u4")
    body = np.concatenate([np.clip(np.round(f * 100), -32768, 32767).astype("<i2").ravel() for f in sampled])
    (OUT_DIR / "points.bin").write_bytes(header.tobytes() + body.tobytes())


def write_preview(points: np.ndarray, boxes: list[dict], path: Path, width: int = 1280, height: int = 720) -> None:
    """Ảnh nhìn từ trên xuống: x sang phải, y lên trên, điểm tô theo độ cao."""
    xs, ys, zs = points[:, 0], points[:, 1], points[:, 2]
    x0, x1 = np.percentile(xs, [0.5, 99.5])
    y0, y1 = np.percentile(ys, [0.5, 99.5])
    scale = min((width - 40) / (x1 - x0), (height - 40) / (y1 - y0))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2

    def to_px(x, y):
        return width / 2 + (x - cx) * scale, height / 2 - (y - cy) * scale

    img = Image.new("RGB", (width, height), (2, 6, 23))
    pixels = np.asarray(img).copy()
    px, py = to_px(xs, ys)
    keep = (px >= 0) & (px < width) & (py >= 0) & (py < height)
    t = np.clip((zs - np.percentile(zs, 2)) / (np.ptp(zs) or 1), 0, 1)[keep]
    colors = np.stack([40 + 60 * t, 90 + 140 * t, 140 + 110 * t], axis=1).astype(np.uint8)
    pixels[py[keep].astype(int), px[keep].astype(int)] = colors
    img = Image.fromarray(pixels)

    draw = ImageDraw.Draw(img)
    for b in boxes:
        (bx, by, _), r, (sx, sy, _) = b["c"], b["r"], b["s"]
        corners = []
        for dx, dy in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
            ox, oy = dx * sx / 2, dy * sy / 2
            corners.append(to_px(bx + ox * math.cos(r) - oy * math.sin(r), by + ox * math.sin(r) + oy * math.cos(r)))
        draw.polygon(corners, outline=LABEL_COLORS.get(b["label"], DEFAULT_COLOR), width=2)
    img.save(path, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--job", type=int, required=True)
    parser.add_argument("--layer", choices=["manual", "tool"], required=True)
    args = parser.parse_args()

    cvat = Cvat()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    job = cvat.json(f"/api/jobs/{args.job}")
    labels = {l["id"]: l["name"] for l in cvat.json(f"/api/labels?task_id={job['task_id']}&page_size=500")["results"]}
    size = int(cvat.json(f"/api/jobs/{args.job}/data/meta")["size"])
    ann = cvat.json(f"/api/jobs/{args.job}/annotations")
    frames_boxes = boxes_per_frame(ann, labels, size)

    out = {"source": args.layer, "frameCount": size, "frames": frames_boxes}
    (OUT_DIR / f"boxes-{args.layer}.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    if args.layer == "manual":
        frames = fetch_frames(cvat, args.job)
        write_points(frames)
        write_preview(downsample(frames[0], 60_000), frames_boxes[0], OUT_DIR / "preview.png")

    total = sum(len(f) for f in frames_boxes)
    print(f"Job {args.job} ({args.layer}): {size} frame, {total} cuboid theo frame -> {OUT_DIR}")


if __name__ == "__main__":
    main()
