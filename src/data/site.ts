// Một chỗ duy nhất để sửa nội dung trang.
// Mục nào còn ghi "Đang cập nhật" là placeholder — nhóm thay khi có thông tin thật.

export const PENDING = 'Đang cập nhật';

export const tool = {
  name: 'auto-annotate',
  tagline: 'Gán nhãn sơ bộ cho job CVAT — từ ảnh 2D đến cuboid 3D trên LiDAR',
  description:
    'Công cụ dòng lệnh Python tạo bản nháp nhãn cho 13 loại tác vụ trên CVAT, để người gán nhãn chỉ cần duyệt và sửa thay vì vẽ lại từ đầu. Điểm nhấn: cuboid 3D theo track qua nhiều frame LiDAR.',
  githubUrl: 'https://github.com/lto7777777/temptool',
} as const;

export const course = {
  name: `Môn học: ${PENDING}`,
  className: 'Nhóm T055',
} as const;

export interface Step {
  title: string;
  description: string;
}

export const steps: Step[] = [
  {
    title: 'Job CVAT',
    description: 'Chọn job cần gán nhãn trên CVAT: ảnh, video hoặc point cloud LiDAR.',
  },
  {
    title: 'Tool tạo bản nháp',
    description: 'auto-annotate chạy model phù hợp với tác vụ và sinh nhãn sơ bộ cho từng frame.',
  },
  {
    title: 'Người duyệt và sửa',
    description: 'Người gán nhãn kiểm tra bản nháp, sửa chỗ sai và bổ sung chỗ còn thiếu.',
  },
  {
    title: 'Đẩy lại CVAT',
    description: 'Nhãn được đẩy lên job và đọc lại từ máy chủ để xác nhận đã ghi đúng.',
  },
];

export interface Task {
  id: string;
  name: string;
  description: string;
  /** Đường dẫn ảnh kết quả trong `public/`; để trống thì hiện khung placeholder. */
  image?: string;
  highlight?: boolean;
}

export const tasks: Task[] = [
  {
    id: 'seg',
    name: 'Phân đoạn đa giác',
    description: 'Vẽ đa giác cho từng đối tượng trong cảnh đường phố bằng Mask2Former (Cityscapes).',
  },
  {
    id: 'bbox',
    name: 'Khung chữ nhật',
    description: 'Phát hiện đối tượng bằng YOLO11s, được YOLO11n kiểm chéo để đánh dấu khung cần xem lại.',
  },
  {
    id: 'pose',
    name: 'Tư thế người',
    description: 'Đặt 17 khớp cơ thể theo chuẩn COCO; khớp model không nhìn thấy được bỏ trống.',
  },
  {
    id: 'face',
    name: 'Điểm mốc khuôn mặt',
    description: 'Đặt điểm mốc lên mắt, chân mày, mũi, miệng và hàm bằng MediaPipe Face Landmarker.',
  },
  {
    id: 'hand',
    name: 'Điểm mốc bàn tay',
    description: 'Đặt 21 điểm lên đầu ngón, khớp ngón và cổ tay bằng MediaPipe Hand Landmarker.',
  },
  {
    id: 'lane',
    name: 'Vạch kẻ làn',
    description: 'Vẽ đường gấp khúc theo vạch kẻ làn trên ảnh dashcam bằng TwinLiteNet.',
  },
  {
    id: 'drivable',
    name: 'Vùng lái được',
    description: 'Tô vùng mặt đường xe có thể chạy phía trước từ ảnh dashcam bằng TwinLiteNet.',
  },
  {
    id: 'cuboid3d',
    name: 'Cuboid trên ảnh 2D',
    description: 'Ước lượng hộp 3D của xe từ một ảnh camera và vẽ lên ảnh theo bố cục 2D của CVAT.',
  },
  {
    id: 'tracking',
    name: 'Theo dõi đối tượng',
    description: 'Gắn mã định danh cho đối tượng xuyên suốt video bằng YOLO11n kết hợp ByteTrack.',
  },
  {
    id: 'skeleton',
    name: 'Khung xương',
    description: 'Tạo khung xương cơ thể theo nhãn skeleton của CVAT, đánh dấu khớp bị che khuất.',
  },
  {
    id: 'segmask',
    name: 'Mặt nạ phân đoạn',
    description: 'Xuất kết quả phân đoạn dưới dạng mặt nạ điểm ảnh thay cho đa giác.',
  },
  {
    id: 'faceskel',
    name: 'Khung xương khuôn mặt',
    description: 'Dựng 7 vùng khuôn mặt với 50 điểm đánh số theo hướng dẫn gán nhãn của môn học.',
  },
  {
    id: 'lidar3d',
    name: 'Cuboid 3D trên LiDAR',
    description:
      'Phát hiện vật thể trên point cloud bằng CenterPoint, kiểm chéo bằng PointPillars, rồi nối thành track cuboid qua các frame.',
    highlight: true,
  },
];

export interface Member {
  name: string;
  studentId: string;
  role: string;
}

export const members: Member[] = [
  { name: 'Phạm Hữu Minh', studentId: '2A202603330', role: 'Cải thiện và kiểm thử tool cùng nhóm' },
  { name: 'Nguyễn Thanh Thản', studentId: '2A202603202', role: 'Cải thiện và kiểm thử tool cùng nhóm; làm landing page' },
  { name: 'Phạm Trần Anh', studentId: '2A202604057', role: 'Cải thiện và kiểm thử tool cùng nhóm' },
  { name: 'Phạm Hoàng Minh', studentId: '2A202603064', role: 'Cải thiện và kiểm thử tool cùng nhóm' },
];

/** Chú thích nguồn của từng lớp cuboid trong demo 3D (INV-2: ghi đúng sự thật). */
export const demoLayers = {
  manual: {
    label: 'Nhãn vẽ tay',
    caption: 'Nhãn vẽ tay trên CVAT — task D26-N53-P1-01, 5 frame.',
  },
  tool: {
    label: 'Output auto-annotate',
    caption: 'Output auto-annotate (lidar3d), chưa qua người sửa.',
    pendingCaption: `Output tool — ${PENDING.toLowerCase()}.`,
  },
} as const;

/** Các phần bằng chứng sẽ hoàn thiện ở S3. */
export const pendingSections = [
  { id: 'ket-qua', title: 'Kết quả', note: 'Bảng số liệu theo tác vụ, kèm kích thước mẫu và nguồn đo.' },
  { id: 'video-demo', title: 'Video demo', note: 'Video quay tool chạy trên CVAT.' },
  { id: 'chay-thu', title: 'Chạy thử', note: 'Lệnh cài đặt và lệnh chạy mẫu, có nút sao chép.' },
  { id: 'gioi-han', title: 'Giới hạn', note: 'Những điều tool chưa làm được và cách đọc số liệu.' },
] as const;
