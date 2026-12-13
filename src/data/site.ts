// Một chỗ duy nhất để sửa nội dung trang.

export const tool = {
  name: 'auto-annotate',
  tagline: 'Pre-label cuboid 3D cho job point cloud LiDAR trên CVAT',
  description:
    'Công cụ dòng lệnh Python (tác vụ lidar3d) tạo bản nháp cuboid 3D theo track qua nhiều frame LiDAR trên CVAT, để người gán nhãn chỉ cần duyệt và sửa thay vì vẽ lại từ đầu.',
  githubUrl: 'https://github.com/lto7777777/temptool',
} as const;

export const course = {
  className: 'Nhóm T055',
} as const;

/** Phần "Vì sao cần tool" — mọi số liệu có nguồn trong `_bmad-output/epic-landing-page/nguon-s3.md`. */
export const whyTool = {
  intro:
    'Gán cuboid 3D trên LiDAR tốn nhiều công: mỗi vật thể cần một hộp có vị trí, kích thước và hướng trong không gian, ở từng frame.',
  reasons: [
    {
      title: 'Mỗi frame hàng chục cuboid',
      description:
        'Chỉ riêng cảnh scene-0061 của nuScenes mini đã có 3.333 cuboid nhãn chuẩn trên 39 khung, trung bình khoảng 85 cuboid mỗi khung.',
    },
    {
      title: 'Cuboid phải thành track',
      description:
        'Guideline yêu cầu track qua các frame theo 8 lớp và giới hạn tầm theo lớp (xe 50 m, người và xe hai bánh 40 m, rào chắn 30 m). Vẽ tay phải tự giữ cùng định danh và kích thước cho một vật thể qua mọi frame.',
    },
    {
      title: 'Sửa bản nháp thay vì vẽ từ đầu',
      description:
        'Tool đưa lên CVAT các track đã có một kích thước cho mỗi vật thể, hướng theo chiều di chuyển và khoảng trống đã lấp; người gán nhãn chỉ duyệt, sửa và bổ sung.',
    },
  ],
  effort: {
    title: 'Số thao tác để có bộ nhãn hoàn chỉnh',
    rows: [
      { label: 'Vẽ tay từ đầu', value: 31643, note: 'mốc so sánh' },
      { label: 'Sửa từ output lidar3d mặc định', value: 32286, note: '+2,0% so với vẽ tay' },
      { label: 'Sửa từ output --lidar-bevfusion', value: 28928, note: '−8,6% so với vẽ tay' },
    ],
    caption:
      'Nhóm tự đo trên nửa test 75 cảnh nuScenes val (UPDATE_LOG temptool 7792bea). Đây là số thao tác tối thiểu máy tính ra cho một người không làm thừa thao tác nào, chưa phải bài đo bấm giờ với người gán nhãn. Bản mặc định hiện chưa giảm được số thao tác; cấu hình --lidar-bevfusion giảm 8,6%.',
  },
} as const;

export interface Step {
  title: string;
  description: string;
}

export const steps: Step[] = [
  {
    title: 'Job CVAT',
    description: 'Chọn job point cloud LiDAR cần gán cuboid 3D trên CVAT.',
  },
  {
    title: 'Tool tạo bản nháp',
    description: 'auto-annotate chạy lidar3d: phát hiện vật thể trên từng frame rồi nối thành track cuboid.',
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
    id: 'lidar3d',
    name: 'Pre-label cuboid 3D trên LiDAR',
    description:
      'Phát hiện vật thể trên point cloud bằng CenterPoint, kiểm chéo bằng PointPillars, rồi nối thành track cuboid qua các frame và đẩy lên CVAT dưới dạng bản nháp (source=auto).',
    highlight: true,
  },
];

/** Đầu vào, đầu ra và các bước của lidar3d (README temptool @ 7792bea, mục "lidar3d"). */
export const lidarTask = {
  facts: [
    { label: 'Đầu vào', value: 'Job point cloud CVAT dữ liệu nuScenes: mỗi frame một lượt quét LiDAR 32 tia và 6 ảnh camera, chuỗi 20 frame cách nhau 0,5 s.' },
    { label: 'Đầu ra', value: 'Track cuboid 3D theo 8 lớp của guideline; xe tới 50 m, người đi bộ và xe hai bánh tới 40 m, rào chắn tới 30 m.' },
    { label: 'Model', value: 'CenterPoint pillar 0,2 (nuScenes) fine-tune trên single sweep; PointPillars FPN làm model kiểm chéo. Cả hai viết lại bằng PyTorch thuần.' },
    { label: 'An toàn', value: 'Kiểm số điểm từng file với CVAT trước khi chạy; từ chối đẩy vào job đã có nhãn; trọng số kiểm SHA-256.' },
  ],
  steps: [
    { title: 'Phát hiện', description: 'CenterPoint chạy trên từng lượt quét, giữ box theo ngưỡng điểm từng nhóm lớp.' },
    { title: 'Ước lượng chuyển động xe', description: 'Căn các điểm trên mặt đất giữa hai lượt quét liên tiếp, rồi nối box thành track trong hệ tọa độ của lượt quét đầu.' },
    { title: 'Làm mượt track', description: 'Mỗi track một kích thước (trung vị có trọng số), yaw theo hướng di chuyển, lấp khoảng trống tới 5 frame.' },
    { title: 'Lọc và đẩy lên CVAT', description: 'Giữ track đủ điểm và nằm trong tầm guideline; cắt track khi vật thể rời tầm; đẩy lên job với source=auto.' },
  ],
} as const;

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
  tool: {
    label: 'Output auto-annotate',
    caption:
      'Output lidar3d (CenterPoint, trọng số công khai OpenMMLab, ngưỡng điểm 0,30), tính riêng từng khung: chưa nối track, chưa kiểm chéo PointPillars, chưa qua người sửa — 2.675 cuboid trên 39 khung.',
  },
  gt: {
    label: 'Nhãn chuẩn nuScenes',
    caption: 'Nhãn chuẩn của nuScenes cho cùng cảnh — 3.333 cuboid trên 39 khung, dùng làm mốc so sánh.',
  },
  attribution:
    'Cảnh scene-0061 của nuScenes v1.0-mini (CC BY-NC-SA 4.0, phi thương mại); cùng lần đo với bảng Kết quả và video.',
} as const;

// ---------------------------------------------------------------------------
// S3 — Bằng chứng kết quả. Số liệu chép từ `_bmad-output/epic-landing-page/nguon-s3.md`.
// INV-2: mỗi số liệu ghi kèm kích thước mẫu và nguồn đo; hai bộ số (nuScenes mini và
// README/UPDATE_LOG của temptool) để ở hai bảng riêng, không trộn vào một dòng.
// ---------------------------------------------------------------------------

/** Repo của chính trang này — nơi chứa script đánh giá nuScenes mini. */
export const siteRepoUrl = 'https://github.com/thannt97/pre-label-cuboid-3D-Landing-Page';

/** Commit temptool mà mọi số liệu S3 dựa vào. */
export const toolCommit = '7792bea';

export const nuscenesAttribution = {
  text: 'Dữ liệu LiDAR và nhãn chuẩn lấy từ nuScenes (Motional), license CC BY-NC-SA 4.0 — chỉ dùng cho mục đích phi thương mại.',
  datasetUrl: 'https://www.nuscenes.org/',
  licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
} as const;

export interface EvalRow {
  scene: string;
  frames: number;
  gt: number;
  output: number;
  tp: number;
  fp: number;
  fn: number;
  /** Phần trăm. */
  precision: number;
  recall: number;
  f1: number;
  /** Trung vị thời gian gọi detect mỗi khung, ms. */
  medianMs: number;
}

/** Đánh giá lidar3d trên nuScenes v1.0-mini (nhóm tự đo, `D:\demo 3D\metrics.csv`). */
export const evalMini = {
  title: 'Đánh giá lidar3d trên nuScenes mini',
  setup: [
    `temptool ${toolCommit}, tác vụ lidar3d`,
    'CenterPoint pillar 0,2 m, trọng số công khai của OpenMMLab (không phải bản fine-tune)',
    'nuScenes v1.0-mini: 10 cảnh, 404 khung keyframe, một lượt quét LIDAR_TOP mỗi khung',
    'Giữ dự đoán có điểm > 0,30 sau circle NMS; GPU RTX 3050',
  ],
  method:
    'Ghép dự đoán với nhãn chuẩn gần nhất cùng lớp nếu tâm XY cách ≤ 2 m. Mỗi cặp là một TP, dự đoán thừa là FP, nhãn bỏ sót là FN. Precision = TP / Output, Recall = TP / GT, F1 = 2TP / (Output + GT). Thời gian là trung vị lời gọi detect, chưa tính đọc tệp và tải model.',
  scriptPath: 'scripts/eval-nuscenes-mini/',
  rows: [
    { scene: 'scene-0061', frames: 39, gt: 3333, output: 2675, tp: 1847, fp: 828, fn: 1486, precision: 69.05, recall: 55.42, f1: 61.48, medianMs: 56.7 },
    { scene: 'scene-0103', frames: 40, gt: 1754, output: 1920, tp: 1170, fp: 750, fn: 584, precision: 60.94, recall: 66.7, f1: 63.69, medianMs: 55.6 },
    { scene: 'scene-0553', frames: 41, gt: 1288, output: 1320, tp: 831, fp: 489, fn: 457, precision: 62.95, recall: 64.52, f1: 63.73, medianMs: 55.3 },
    { scene: 'scene-0655', frames: 41, gt: 1720, output: 1738, tp: 1191, fp: 547, fn: 529, precision: 68.53, recall: 69.24, f1: 68.88, medianMs: 57.1 },
    { scene: 'scene-0757', frames: 41, gt: 531, output: 854, tp: 378, fp: 476, fn: 153, precision: 44.26, recall: 71.19, f1: 54.58, medianMs: 54.8 },
    { scene: 'scene-0796', frames: 40, gt: 513, output: 673, tp: 270, fp: 403, fn: 243, precision: 40.12, recall: 52.63, f1: 45.53, medianMs: 57.2 },
    { scene: 'scene-0916', frames: 41, gt: 1964, output: 2068, tp: 1439, fp: 629, fn: 525, precision: 69.58, recall: 73.27, f1: 71.38, medianMs: 57.2 },
    { scene: 'scene-1077', frames: 41, gt: 609, output: 720, tp: 391, fp: 329, fn: 218, precision: 54.31, recall: 64.2, f1: 58.84, medianMs: 57.2 },
    { scene: 'scene-1094', frames: 40, gt: 1548, output: 1922, tp: 1076, fp: 846, fn: 472, precision: 55.98, recall: 69.51, f1: 62.02, medianMs: 58.3 },
    { scene: 'scene-1100', frames: 40, gt: 844, output: 1071, tp: 621, fp: 450, fn: 223, precision: 57.98, recall: 73.58, f1: 64.86, medianMs: 60.3 },
  ] satisfies EvalRow[],
  total: { scene: 'Tổng', frames: 404, gt: 14104, output: 14961, tp: 9214, fp: 5747, fn: 4890, precision: 61.59, recall: 65.33, f1: 63.4, medianMs: 56.6 } satisfies EvalRow,
};

export interface TaskResult {
  task: string;
  result: string;
  sample: string;
  source: string;
}

/** Số liệu lidar3d từ README / UPDATE_LOG của temptool @ 7792bea (nhóm tự đo). */
export const taskResults: TaskResult[] = [
  {
    task: 'lidar3d (mặc định)',
    result: 'Đẩy lên CVAT local v2.82.0: 73 track, 620 shape; đọc lại khớp ≤ 8 mm, ≤ 0,005 rad',
    sample: '40 frame',
    source: 'UPDATE_LOG, thử ngày 10/12',
  },
  {
    task: 'lidar3d --lidar-bevfusion',
    result: 'Đẩy lên CVAT local v2.82.0: 47 track, 325 keyframe, 449 box; đọc lại khớp ≤ 7 mm',
    sample: '40 frame',
    source: 'UPDATE_LOG, thử ngày 10/12',
  },
  {
    task: 'lidar3d (bản cũ)',
    result: 'Đẩy lên job 2801 và đọc lại đủ 111 track, 914 shape; 94 track được chấm bằng mắt trên LiDAR + 6 camera',
    sample: '40 frame, 2 sequence (job 2801)',
    source: 'README, job CVAT thật',
  },
  {
    task: 'lidar3d (mặc định)',
    result: 'mAP 0,4624 — CenterPoint pillar, trọng số fine-tune',
    sample: '75 cảnh (nửa test của nuScenes val)',
    source: 'README, đánh giá nuScenes',
  },
  {
    task: 'lidar3d (thử nghiệm)',
    result: 'mAP 0,5179 với voxel 0,075; mAP 0,5469 với BEVFusion chỉ LiDAR',
    sample: '75 cảnh (nửa test của nuScenes val)',
    source: 'README, đánh giá nuScenes',
  },
  {
    task: 'lidar3d (số thao tác sửa)',
    result:
      'Vẽ tay từ đầu 31.643; sửa từ output mặc định 32.286; sửa từ --lidar-bevfusion 28.928 (−10,4%). Số thao tác tối thiểu tính bằng máy, chưa bấm giờ với người gán nhãn',
    sample: '75 cảnh (nửa test của nuScenes val)',
    source: 'README',
  },
];

export interface CommandBlock {
  id: string;
  title: string;
  note?: string;
  shell: 'bash' | 'powershell';
  code: string;
}

/** Lệnh mẫu (INV-3: chỉ placeholder `<job-id>`, `<MSSV>`; không địa chỉ CVAT, mật khẩu, API key). */
export const commands: CommandBlock[] = [
  {
    id: 'cai-dat',
    title: 'Cài đặt',
    note: 'Đã thử trên Python 3.13, Windows 11. Tùy chọn --lidar-review và --lidar-bevfusion cần cài thêm theo README.',
    shell: 'bash',
    code: `git clone ${tool.githubUrl}.git
cd temptool
pip install -r requirements.txt`,
  },
  {
    id: 'chay-thu-lidar3d',
    title: 'Chạy thử lidar3d, không ghi lên CVAT',
    note: 'Thay <job-id> và <MSSV> bằng job của bạn. Mật khẩu CVAT được hỏi qua dấu nhắc ẩn khi chạy và không lưu lại; không ghi mật khẩu vào lệnh.',
    shell: 'bash',
    code: 'python annotate.py --task lidar3d --job <job-id> --user <MSSV> --dry-run --stats',
  },
  {
    id: 'day-len-cvat',
    title: 'Đẩy bản nháp lên CVAT',
    note: 'Chỉ chạy khi đã xem kết quả --dry-run. Tool chặn đẩy vào job đã có dữ liệu.',
    shell: 'bash',
    code: 'python annotate.py --task lidar3d --job <job-id> --user <MSSV> --push',
  },
  {
    id: 'test-offline',
    title: 'Test offline',
    shell: 'bash',
    code: 'python -m unittest test_geometry',
  },
  {
    id: 'tai-lap-nuscenes-mini',
    title: 'Tái lập đánh giá nuScenes mini',
    note: 'PowerShell, Python 3.13; cần tự tải nuScenes v1.0-mini. Script dùng trọng số công khai mà lidar3d.WEIGHTS_URL trỏ tới; có thể chạy CPU, render.py cần Chrome.',
    shell: 'powershell',
    code: `git clone ${siteRepoUrl}.git
cd pre-label-cuboid-3D-Landing-Page/${evalMini.scriptPath}
git clone ${tool.githubUrl}.git
git -C temptool checkout ${toolCommit}
python -m pip install numpy scipy torch playwright pillow imageio-ffmpeg
$data = "$HOME/datasets/nuscenes-mini"
python run.py "$data"
python build.py "$data"
python render.py`,
  },
];

export const video = {
  src: '/s3/demo.mp4',
  poster: '/s3/compare.jpg',
  width: 1440,
  height: 810,
  sizeLabel: 'MP4, 27 giây, 20,8 MB',
  caption:
    'Bản render kết quả lidar3d trên nuScenes mini (scene-0061) trong viewer của nhóm — không phải video quay thao tác trên CVAT. Hộp xanh là dự đoán của tool, nét cam đứt là nhãn chuẩn.',
  timeline: [
    { at: '0–2,5 s', label: 'Đám mây điểm LiDAR gốc' },
    { at: '2,5–5 s', label: 'Cuboid do CenterPoint dự đoán' },
    { at: '5–7,5 s', label: 'Đối chiếu với nhãn chuẩn' },
    { at: '7,5–27 s', label: 'Dự đoán qua 39 khung hình' },
  ],
} as const;

export const limits = {
  summary:
    'Output của tool là bản nháp: người gán nhãn vẫn phải duyệt và sửa trước khi dùng. Mọi số liệu trên trang do nhóm tự đo trên mẫu nhỏ (40 frame trên CVAT, 404 khung nuScenes mini, nửa test 75 cảnh nuScenes val), chưa phải đánh giá độc lập.',
  tool: [
    'Xe tải dài 10–15 m: tool để người gán vẽ (quyết định ngày 10/12).',
    'Chế độ mặc định không ghi lớp xe hai bánh (two_wheels); chỉ --lidar-bevfusion mới ghi.',
    'Đánh giá bằng mắt chỉ làm trên job 2801 (2 sequence, 40 frame).',
    'Model học trên LiDAR nuScenes; dữ liệu cảm biến khác có thể cho kết quả kém hơn.',
    'Trọng số fine-tune từ nuScenes là phi thương mại nên không có trong repo và không công bố trên trang.',
  ],
  measurement: [
    'nuScenes mini có thể trùng dữ liệu huấn luyện của trọng số công khai; chưa chứng minh khả năng tổng quát trên tập độc lập.',
    'Đánh giá mini chỉ ghép theo tâm XY; chưa đo độ cao, kích thước, yaw hay IoU 3D, và không quy đổi sang mAP/NDS chính thức.',
    'Trọng số công khai học trên 10 lượt quét, lần thử dùng 1 lượt mỗi khung; chỉ chạy CenterPoint, chưa có PointPillars kiểm chéo, liên kết track hay đồng bộ CVAT.',
    'Một vật thể được đếm lại ở mỗi khung nó xuất hiện. Video chỉ có scene-0061.',
    'Số thao tác sửa là số tối thiểu tính bằng máy, chưa có bài đo bấm giờ với người gán nhãn.',
  ],
} as const;
