export interface WrongQuestionEntry {
  id: string;
  question: string;
  correctAnswer: string;
  topic: string;
  wrongCount: number;
}

export interface StemProjectItem {
  id: string;
  title: string;
  groupName: string;
  className: string;
  modelRoute: 'thuc-vat' | 'dong-vat' | 'vi-khuan' | 'nam-dam';
  description: string;
  createdAt: string;
  photoDataUrl?: string;
}

export interface PortalMetrics {
  knowledgeViews: number;
  simRuns: number;
  aiDetectiveAttempts: number;
  aiDetectiveCorrect: number;
  aiTrainSamples: number;
  wheelSpins: number;
  liveQuizPlayed: number;
  liveQuizCorrect: number;
  wrongNotebook: WrongQuestionEntry[];
  stemProjects: StemProjectItem[];
  classRoster: string[];
  calledStudents: string[];
}

const STORAGE_KEY = 'khtn_portal_metrics_v1';

const DEFAULT_ROSTER = [
  'Nguyễn Minh Anh',
  'Trần Gia Bảo',
  'Lê Ngọc Châu',
  'Phạm Hoàng Dũng',
  'Hoàng Khánh Duy',
  'Vũ Thảo Nguyên',
  'Đặng Quốc Huy',
  'Bùi Phương Linh',
  'Đỗ Quang Minh',
  'Ngô Bảo Ngọc',
  'Hồ Tuấn Kiệt',
  'Dương Hải Yến',
];

const DEFAULT_STEM_PROJECTS: StemProjectItem[] = [
  {
    id: 'stem-mau-01',
    title: 'Trạm trồng nấm bào ngư mini lớp 6A1',
    groupName: 'Nhóm 1 — Bào Tử Xanh',
    className: '6A1',
    modelRoute: 'nam-dam',
    description:
      'Theo dõi độ ẩm 80% và nhiệt độ 26°C trong 7 ngày, nấm bào ngư mọc cụm đều và cho thu hoạch 240g.',
    createdAt: '2026-12-10',
  },
  {
    id: 'stem-mau-02',
    title: 'Mô hình Tế bào thực vật bằng vật liệu tái chế',
    groupName: 'Nhóm 2 — Lục Lạp',
    className: '6A2',
    modelRoute: 'thuc-vat',
    description:
      'Chế tạo từ hộp giấy carton, nắp chai xanh làm lục lạp và túi nước làm không bào trung tâm (tỷ lệ phóng đại 5.000×).',
    createdAt: '2026-12-12',
  },
];

function createDefaultMetrics(): PortalMetrics {
  return {
    knowledgeViews: 1,
    simRuns: 0,
    aiDetectiveAttempts: 0,
    aiDetectiveCorrect: 0,
    aiTrainSamples: 0,
    wheelSpins: 0,
    liveQuizPlayed: 0,
    liveQuizCorrect: 0,
    wrongNotebook: [],
    stemProjects: [...DEFAULT_STEM_PROJECTS],
    classRoster: [...DEFAULT_ROSTER],
    calledStudents: [],
  };
}

export function loadMetrics(): PortalMetrics {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultMetrics();
    const parsed = JSON.parse(raw) as Partial<PortalMetrics>;
    return {
      ...createDefaultMetrics(),
      ...parsed,
      wrongNotebook: Array.isArray(parsed.wrongNotebook) ? parsed.wrongNotebook : [],
      stemProjects:
        Array.isArray(parsed.stemProjects) && parsed.stemProjects.length > 0
          ? parsed.stemProjects
          : [...DEFAULT_STEM_PROJECTS],
      classRoster:
        Array.isArray(parsed.classRoster) && parsed.classRoster.length > 0
          ? parsed.classRoster
          : [...DEFAULT_ROSTER],
      calledStudents: Array.isArray(parsed.calledStudents) ? parsed.calledStudents : [],
    };
  } catch {
    return createDefaultMetrics();
  }
}

export function saveMetrics(metrics: PortalMetrics): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(metrics));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateMetrics(mutator: (draft: PortalMetrics) => void): PortalMetrics {
  const current = loadMetrics();
  mutator(current);
  saveMetrics(current);
  return current;
}

export function recordWrongQuestion(entry: Omit<WrongQuestionEntry, 'wrongCount'>): void {
  updateMetrics((m) => {
    const existing = m.wrongNotebook.find((q) => q.id === entry.id);
    if (existing) {
      existing.wrongCount += 1;
    } else {
      m.wrongNotebook.unshift({ ...entry, wrongCount: 1 });
    }
  });
}

export function exportMetricsCsv(m: PortalMetrics): string {
  const aiAccuracy =
    m.aiDetectiveAttempts > 0
      ? Math.round((m.aiDetectiveCorrect / m.aiDetectiveAttempts) * 100)
      : 0;
  const quizAccuracy =
    m.liveQuizPlayed > 0 ? Math.round((m.liveQuizCorrect / m.liveQuizPlayed) * 100) : 0;

  const rows = [
    ['Chi so minh chung SKKN', 'Gia tri'],
    ['Luot xem Tram Tri Thuc', String(m.knowledgeViews)],
    ['Luot chay Thi nghiem mo phong', String(m.simRuns)],
    ['So luot quay Vong quay goi ten', String(m.wheelSpins)],
    ['So hoc sinh da tham gia luot hien tai', String(m.calledStudents.length)],
    ['So cau Trac nghiem Live da choi', String(m.liveQuizPlayed)],
    ['Ty le dung Trac nghiem Live (%)', `${quizAccuracy}%`],
    ['So mau du lieu HS day AI', String(m.aiTrainSamples)],
    ['Ty le Tham tu bat loi AI dung (%)', `${aiAccuracy}%`],
    ['So san pham STEM gan ma QR', String(m.stemProjects.length)],
  ];
  return rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
}
