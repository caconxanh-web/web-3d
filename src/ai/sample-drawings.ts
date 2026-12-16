import type { CellId } from '../content';
import type { CellContent } from '../content/schema';
import type { DrawingResult } from './drawing-schema';

export interface SampleDrawingBundle {
  imageUrl: string;
  buttonLabel: string;
  caption: string;
  result: DrawingResult;
}

export const SAMPLE_STUDENT_DRAWINGS: Partial<Record<CellId, SampleDrawingBundle>> = {
  'thuc-vat': {
    imageUrl: '/samples/hs-thuc-vat.jpg',
    buttonLabel: '🖍️ Thử bản vẽ Tế bào Thực vật thật của HS',
    caption: 'Bản vẽ tay Tế bào thực vật (hình lục giác xanh, đầy đủ 11 bộ phận và chú thích song ngữ Anh – Việt).',
    result: {
      loai: 'thuc_vat',
      hinh_dang: 'goc_canh',
      huong: 0,
      bo_phan: [
        {
          key: 'thanh',
          vi_tri: { x: 0.5, y: 0.5 },
          kich_thuoc: 0.95,
          hs_ghi: 'Cell wall (Thành tế bào): Bảo vệ, nâng đỡ và giữ hình dạng tế bào.',
          chu_thich_dung: true,
        },
        {
          key: 'mang',
          vi_tri: { x: 0.5, y: 0.5 },
          kich_thuoc: 0.88,
          hs_ghi: 'Cell membrane (Màng tế bào / màng sinh chất): Kiểm soát các chất đi vào, đi ra khỏi tế bào.',
          chu_thich_dung: true,
        },
        {
          key: 'tbc',
          vi_tri: { x: 0.5, y: 0.55 },
          kich_thuoc: 0.84,
          hs_ghi: 'Môi trường tế bào chất màu vàng chứa các bào quan.',
          chu_thich_dung: true,
        },
        {
          key: 'nhan',
          vi_tri: { x: 0.34, y: 0.32 },
          kich_thuoc: 0.34,
          hs_ghi: 'Màng nhân bao bọc bảo vệ nhân; Chất nhiễm sắc chứa DNA mang thông tin di truyền.',
          chu_thich_dung: true,
        },
        {
          key: 'nhancon',
          vi_tri: { x: 0.35, y: 0.33 },
          kich_thuoc: 0.14,
          hs_ghi: 'Nhân con: Tổng hợp rRNA và tham gia tạo ribosome.',
          chu_thich_dung: true,
        },
        {
          key: 'khongbao',
          vi_tri: { x: 0.52, y: 0.48 },
          kich_thuoc: 0.46,
          hs_ghi: 'Không bào: Lưu trữ nước và chất dinh dưỡng.',
          chu_thich_dung: true,
        },
        {
          key: 'lucla',
          vi_tri: { x: 0.62, y: 0.28 },
          kich_thuoc: 0.22,
          hs_ghi: 'Lục lạp: Chứa diệp lục giúp hấp thụ ánh sáng mặt trời.',
          chu_thich_dung: true,
        },
        {
          key: 'tithe',
          vi_tri: { x: 0.72, y: 0.56 },
          kich_thuoc: 0.22,
          hs_ghi: 'Mitochondria (Ti thể): Hô hấp tế bào, tạo năng lượng ATP.',
          chu_thich_dung: true,
        },
        {
          key: 'luoinoichat',
          vi_tri: { x: 0.26, y: 0.44 },
          kich_thuoc: 0.24,
          hs_ghi: 'RER (Lưới nội chất hạt): Tổng hợp và vận chuyển protein.',
          chu_thich_dung: true,
        },
        {
          key: 'golgi',
          vi_tri: { x: 0.28, y: 0.65 },
          kich_thuoc: 0.2,
          hs_ghi: 'Bộ máy Golgi: Chỉnh sửa, đóng gói và phân phối protein, lipid.',
          chu_thich_dung: true,
        },
        {
          key: 'ribosome',
          vi_tri: { x: 0.42, y: 0.72 },
          kich_thuoc: 0.1,
          hs_ghi: 'Ribosome: Nơi tổng hợp protein.',
          chu_thich_dung: true,
        },
      ],
      thieu: [],
      sai: [],
      tot: [
        'Vẽ xuất sắc khung thành tế bào lục giác màu xanh lá và không bào trung tâm lớn rất đặc trưng của tế bào thực vật.',
        'Đủ 11/11 bộ phận chuẩn + mở rộng (kể cả cầu sinh chất plasmodesmata và thể peroxisome), chú thích song ngữ Anh – Việt rõ ràng.',
        'Chức năng của từng bào quan (lục lạp, ti thể, màng sinh chất, nhân con, Golgi) đều rất chính xác.',
      ],
      gop_y: [
        'Kiểm tra lại chính tả tiếng Anh một chút: "mitochondria" (bản vẽ ghi "mitochondiar") và "microtubule" ("microtuble").',
        'Có thể tô rõ hơn vài hạt lục lạp màu xanh đậm để phân biệt nổi bật với không bào trung tâm màu xanh ngọc.',
      ],
    },
  },
  'vi-khuan': {
    imageUrl: '/samples/hs-nhan-so.jpg',
    buttonLabel: '🖍️ Thử bản vẽ Tế bào Nhân sơ thật của HS',
    caption: 'Bản vẽ tay Tế bào nhân sơ (vi khuẩn hình que cắt lát, vùng nhân hồng, tế bào chất xanh, lông mao và 3 roi vàng).',
    result: {
      loai: 'vi_khuan',
      hinh_dang: 'que',
      huong: 0,
      bo_phan: [
        {
          key: 'vo',
          vi_tri: { x: 0.5, y: 0.5 },
          kich_thuoc: 0.95,
          hs_ghi: 'Lớp vỏ ngoài màu vàng phủ lông mao (đã vẽ rõ trên hình).',
          chu_thich_dung: true,
        },
        {
          key: 'thanh',
          vi_tri: { x: 0.5, y: 0.5 },
          kich_thuoc: 0.9,
          hs_ghi: 'Lớp thành màu nâu bao ngoài màng tế bào (chưa ghi chú thích chữ).',
          chu_thich_dung: true,
        },
        {
          key: 'mang',
          vi_tri: { x: 0.5, y: 0.5 },
          kich_thuoc: 0.84,
          hs_ghi: 'Màng tế bào: Có ở mọi tế bào, bao bọc tế bào chất. Tham gia vào quá trình trao đổi chất giữa tế bào và môi trường.',
          chu_thich_dung: true,
        },
        {
          key: 'tbc',
          vi_tri: { x: 0.52, y: 0.5 },
          kich_thuoc: 0.8,
          hs_ghi: 'Tế bào chất: Nằm giữa màng tế bào và vùng nhân. Tác dụng: trao đổi chất.',
          chu_thich_dung: true,
        },
        {
          key: 'nhan',
          vi_tri: { x: 0.55, y: 0.5 },
          kich_thuoc: 0.42,
          hs_ghi: 'Vùng nhân: Nơi chứa vật chất di truyền, điều khiển các hoạt động sống của tế bào.',
          chu_thich_dung: true,
        },
        {
          key: 'ribosome',
          vi_tri: { x: 0.55, y: 0.42 },
          kich_thuoc: 0.12,
          hs_ghi: 'Các hạt xanh dương li ti rải trong tế bào chất (ribosome).',
          chu_thich_dung: true,
        },
        {
          key: 'roi',
          vi_tri: { x: 0.92, y: 0.5 },
          kich_thuoc: 0.45,
          hs_ghi: 'Đã vẽ 3 sợi roi uốn lượn rất sinh động ở đuôi tế bào (nên thêm chú thích chữ).',
          chu_thich_dung: true,
        },
        {
          key: 'long',
          vi_tri: { x: 0.5, y: 0.15 },
          kich_thuoc: 0.25,
          hs_ghi: 'Đã vẽ đều các lông mao màu cam quanh vỏ ngoài (nên thêm chú thích chữ).',
          chu_thich_dung: true,
        },
      ],
      thieu: ['plasmid', 'hat', 'trunggian'],
      sai: [],
      tot: [
        'Bố cục cắt lát 3D trên giấy cực kỳ trực quan, màu sắc tương phản nổi bật (vỏ vàng, tế bào chất xanh, vùng nhân hồng).',
        'Chú thích đúng và rõ ràng 3 thành phần chính theo SGK KHTN 6: Vùng nhân, Tế bào chất, Màng tế bào.',
        'Vẽ thêm rất sinh động các hạt ribosome, lông mao quanh thân và chùm roi giúp vi khuẩn di chuyển.',
      ],
      gop_y: [
        'Em nhớ ghi chú thêm chữ cho Thành tế bào, Roi (tiên mao) và Lông mao mà em đã vẽ rất đẹp trên hình.',
        'Lưu ý nhỏ chính tả: "vật chất di truyền" (trong bài viết nhầm thành "di chuyền").',
        'Ghi thêm ý "vùng nhân không có màng nhân bao bọc" để nhấn mạnh đặc điểm tế bào nhân sơ nhé!',
      ],
    },
  },
};

export function buildLocalFallbackResult(content: CellContent): DrawingResult {
  const loaiMap: Record<CellContent['id'], DrawingResult['loai']> = {
    'vi-khuan': 'vi_khuan',
    'dong-vat': 'dong_vat',
    'thuc-vat': 'thuc_vat',
    'nam-dam': 'khac',
  };
  const shapeMap: Record<CellContent['hinh_dang'], DrawingResult['hinh_dang']> = {
    capsule: 'que',
    sphere: 'tron',
    box: 'goc_canh',
    mushroom: 'khac',
  };

  const coreParts = content.bo_phan.filter((p) => p.nhom === 'chinh');
  return {
    loai: loaiMap[content.id],
    hinh_dang: shapeMap[content.hinh_dang],
    huong: 0,
    bo_phan: coreParts.map((p, idx) => ({
      key: p.key,
      vi_tri: { x: 0.35 + ((idx * 17) % 35) / 100, y: 0.4 + ((idx * 13) % 25) / 100 },
      kich_thuoc: 0.3,
      hs_ghi: '',
      chu_thich_dung: true,
    })),
    thieu: [],
    sai: [],
    tot: [
      'Đã nhận ảnh bản vẽ của em và tự động mở chế độ dựng 3D nhanh tại máy.',
      'Em hãy tick chọn đúng các bộ phận em đã vẽ trên giấy rồi bấm "Dựng mô hình 3D từ bản vẽ".',
    ],
    gop_y: [
      'Để AI tự đọc chữ viết tay và chấm điểm chi tiết từng chú thích, giáo viên chỉ cần thêm ANTHROPIC_API_KEY trên Vercel.',
    ],
  };
}
