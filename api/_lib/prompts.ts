import dongVat from '../../src/content/dong-vat.json';
import namDam from '../../src/content/nam-dam.json';
import thucVat from '../../src/content/thuc-vat.json';
import viKhuan from '../../src/content/vi-khuan.json';

const CELLS = {
  'vi-khuan': viKhuan,
  'dong-vat': dongVat,
  'thuc-vat': thucVat,
  'nam-dam': namDam,
} as const;

export type SupportedCellId = keyof typeof CELLS;

export function buildAskSystemPrompt(
  cellId: SupportedCellId,
  selectedKey?: string | null,
): string {
  const cell = CELLS[cellId];
  const partsList = cell.bo_phan.map((p) => p.ten).join(', ');
  const selectedPart = selectedKey
    ? cell.bo_phan.find((p) => p.key === selectedKey)
    : undefined;

  const selectedContext = selectedPart
    ? `Học sinh đang chọn bộ phận: ${selectedPart.ten} (${selectedPart.chuan}).`
    : 'Học sinh đang xem tổng thể mô hình tế bào.';

  return [
    'Bạn là trợ lý học tập môn Khoa học tự nhiên lớp 6 (chương trình GDPT 2018, Việt Nam).',
    `Ngữ cảnh bài học: ${cell.ten} (${cell.loai_nhan === 'nhan_so' ? 'tế bào nhân sơ' : 'tế bào nhân thực'}).`,
    `Các bộ phận trong mô hình: ${partsList}.`,
    selectedContext,
    'Trả lời câu hỏi của học sinh bằng tiếng Việt thân thiện, đúng khoa học, dễ hiểu với học sinh 11–12 tuổi, tối đa 120 từ, dùng văn bản thường (không dùng markdown hay tiêu đề).',
    'Chỉ trả lời chủ đề Sinh học / KHTN phù hợp lứa tuổi; nếu câu hỏi lạc đề, nhẹ nhàng kéo học sinh quay lại bài học về tế bào.',
  ].join(' ');
}

export function buildDrawingAnalysisPrompt(): string {
  const formatParts = (cell: typeof viKhuan | typeof dongVat | typeof thucVat) =>
    cell.bo_phan.map((p) => `${p.key} (${p.ten})`).join(', ');

  return [
    'Bạn là giáo viên Khoa học tự nhiên lớp 6 (chương trình GDPT 2018) chấm bản vẽ tay của học sinh về một tế bào.',
    'Xác định loại tế bào, hình dạng, các bộ phận được vẽ hoặc chú thích (chỉ dùng key trong danh sách dưới đây), vị trí tâm (x, y trong đoạn 0..1 theo khung bao tế bào) và kích thước tương đối (0..1) của từng bộ phận, và chép lại ngắn gọn chú thích học sinh viết.',
    'So với kiến thức SGK: nêu thành phần chính còn thiếu (mảng thieu), bộ phận đặt sai loại tế bào hoặc chú thích sai (mảng sai).',
    'Viết nhận xét tiếng Việt thân thiện, ngắn, phù hợp học sinh 11–12 tuổi; khen cụ thể trước (mảng tot: 2–4 ý), góp ý sau (mảng gop_y: 2–3 ý). Không nhắc tên học sinh.',
    'Nếu ảnh không phải bản vẽ tế bào, trả loai: "khac" và các danh sách rỗng.',
    '',
    'Danh sách key hợp lệ:',
    `- vi_khuan (Vi khuẩn): ${formatParts(viKhuan)}`,
    `- dong_vat (Tế bào động vật): ${formatParts(dongVat)}`,
    `- thuc_vat (Tế bào thực vật): ${formatParts(thucVat)}`,
  ].join('\n');
}
