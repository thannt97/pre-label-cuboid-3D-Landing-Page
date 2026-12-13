# S3 · Gán nhãn cuboid 3D LiDAR

[Demo 3D](demo.html) · [Video 27 giây](demo.mp4) · [Bảng CSV](metrics.csv) · [Dự đoán và nhãn chuẩn](results.json)

## Ảnh minh họa

[Điểm LiDAR](input.png) và [dự đoán](output.png) ở khung đầu scene-0061. Hộp xanh là dự đoán, nét cam đứt là nhãn chuẩn. Số hộp tính cả vùng ngoài màn hình. Phần trăm cạnh hộp là điểm tin cậy.

![Đối chiếu](compare.png)

## Bảng kết quả

[temptool 7792bea](https://github.com/lto7777777/temptool/blob/7792bea/lidar3d.py) · CenterPoint pillar 0,2 m · OpenMMLab · nuScenes v1.0-mini · RTX 3050.

TABLE_HERE

Mỗi khung dùng một lượt quét LIDAR_TOP. Giữ dự đoán điểm > 0,30 sau circle NMS. Chuyển nhãn chuẩn về hệ LiDAR qua ego_pose và calibrated_sensor. Giữ 10 lớp phát hiện nuScenes với ít nhất một điểm LiDAR trong hộp.

Xét dự đoán từ điểm cao xuống thấp trong từng khung. Ghép với nhãn gần nhất chưa ghép cùng lớp nếu khoảng cách tâm XY ≤ 2 m. Mỗi cặp là một TP. Dự đoán thừa là FP, nhãn bỏ sót là FN. Precision = TP / Output, Recall = TP / GT, F1 = 2TP / (Output + GT). Total tính trên tổng số hộp. Median đo thời gian gọi detect, gồm tạo voxel và giải mã, chưa tính đọc tệp, tải mô hình hay hiển thị.

## Video demo

Video lần lượt hiển thị điểm gốc (0–2,5 giây), dự đoán (2,5–5), đối chiếu (5–7,5) rồi phát 39 khung (7,5–27). Mở demo.html bằng Chrome hoặc Edge để bật tắt **Output auto-annotate** và **Ground truth**. Kéo để xoay, Shift + kéo để di chuyển, cuộn để thu phóng.

## Lệnh chạy thử

Chạy PowerShell tại thư mục chứa S3.md với Python 3.13. Nếu giải nén ở nơi khác và chưa có thư mục temptool, chạy hai lệnh sau.

~~~powershell
git clone https://github.com/lto7777777/temptool.git
git -C temptool checkout 7792bea
~~~

Thay đường dẫn dữ liệu nếu chuyển máy. run.py tải cp.pth nếu thiếu và dùng lidar3d.py kiểm tra SHA-256. Có thể chạy CPU. Để xuất lại ảnh và video cần Chrome.

~~~powershell
python -m pip install numpy scipy torch playwright pillow imageio-ffmpeg
$data = "$HOME/datasets/nuscenes-mini"
python run.py "$data"
python build.py "$data"
python render.py
~~~

## Giới hạn

- Mini có thể trùng dữ liệu huấn luyện. Kết quả chưa chứng minh khả năng tổng quát trên tập độc lập.
- Ghép tâm XY chưa đánh giá độ cao, kích thước, yaw hoặc IoU 3D. Không quy đổi sang mAP hay NDS chính thức.
- Trọng số công khai học trên 10 lượt quét. Lần thử dùng một lượt mỗi khung vì mục tiêu là gán nhãn từng khung. Repo không kèm trọng số tinh chỉnh riêng. Chỉ chạy CenterPoint, chưa kiểm tra chéo bằng PointPillars, liên kết track hay đồng bộ CVAT.
- Một vật thể có thể được đếm ở nhiều khung. Demo chỉ nhúng scene-0061, bảng tính cả 10 cảnh. Cần rà soát thủ công hộp thừa, đối tượng bị bỏ sót và hình học hộp.
- Dữ liệu nuScenes dùng cho mục đích phi thương mại.
