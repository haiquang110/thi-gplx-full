const motor = 'moto';
const three = 'three';
const cars = 'full';

const mobileRules = [8, 1, 1, 0, 8, 6];
const carRules = [8, 1, 1, 1, 9, 9];
const lightTruckRules = [10, 1, 2, 1, 10, 10];
const truckRules = [10, 1, 2, 1, 14, 11];
const heavyRules = [10, 1, 2, 1, 16, 14];

export const categories = [
  { id: 'rules', name: 'Quy tắc giao thông', last: 180 },
  { id: 'culture', name: 'Văn hóa và đạo đức', last: 205 },
  { id: 'technique', name: 'Kỹ thuật lái xe', last: 263 },
  { id: 'mechanics', name: 'Cấu tạo và sửa chữa', last: 300 },
  { id: 'signs', name: 'Biển báo đường bộ', last: 485 },
  { id: 'situations', name: 'Sa hình và tình huống', last: 600 }
];

export const sources = {
  bank: 'https://csgtmedia.bocongan.gov.vn/upload/services/725823572_600%20c%C3%A2u%20h%E1%BB%8Fi%20d%C3%B9ng%20cho%20s%C3%A1t%20h%E1%BA%A1ch%20GPLX%20c%C6%A1%20gi%E1%BB%9Bi%20%C4%91%C6%B0%E1%BB%9Dng%20b%E1%BB%99.pdf',
  guide: 'https://xaydungchinhsach.chinhphu.vn/huong-dan-su-dung-bo-600-cau-hoi-dung-de-sat-hach-lai-xe-co-gioi-duong-bo-119250513110514585.htm',
  current: 'https://vanban.chinhphu.vn/?docid=213022&pageid=27160',
  future: 'https://vanban.chinhphu.vn/?docid=218725&pageid=27160',
  license: 'https://xaydungchinhsach.chinhphu.vn/tu-1-1-2025-co-nhung-hang-giay-phep-lai-xe-nao-119240812165630751.htm',
  transition: 'https://vanban.org/van-ban/luat-trat-tu-an-toan-giao-thong-duong-bo-2024-36-2024-qh15/dieu-89',
  studyReference: 'https://daotaolaixehd.com.vn/bodelt/index_3.php?bode=600',
  studyArticle: 'https://daotaolaixehd.com.vn/600-cau-hoc-ly-thuyet-thi-lai-xe',
  studyPdf: 'https://drive.google.com/file/d/19VX-NcLX_RlXMcVR91Pe1g1lT_x3Hrsc/view',
  trafficLaw: 'https://vanban.chinhphu.vn/?docid=211194&pageid=27160'
};

export const defaultBankSource = 'bocongan';
export const questionBanks = [
  { id: defaultBankSource, name: 'Bộ Công an', pdf: sources.bank, codePrefix: '' },
  {
    id: 'daotaolaixehd',
    name: 'Đào Tạo Lái Xe HD',
    pdf: 'https://daotaolaixehd.com.vn/wp-content/uploads/2025/05/Bo-600-cau-hoi-thi-ly-thuyet-lai-xe_daotaolaixehd.pdf',
    codePrefix: 'HD-'
  }
];

const definitions = [
  ['A1', 'Xe máy phổ thông', 'Đến 125 cm³ hoặc 11 kW', 'motorcycle', motor, 21, 19, mobileRules, 40, 27],
  ['A', 'Xe máy phân khối lớn', 'Trên 125 cm³ hoặc 11 kW', 'motorcycle', motor, 23, 19, mobileRules, 40, 27],
  ['B', 'Ô tô con', 'Đến 8 chỗ hoặc xe tải đến 3,5 tấn', 'car', cars, 27, 20, carRules, 50, 33],
  ['B1', 'Mô tô ba bánh', 'Mô tô ba bánh và xe hạng A1', 'motorcycle', three, 23, 19, mobileRules, 50, 33],
  ['C1', 'Xe tải trung', 'Trên 3,5 đến 7,5 tấn', 'truck', cars, 32, 22, lightTruckRules, 60, 40],
  ['C', 'Xe tải nặng', 'Trên 7,5 tấn', 'truck', cars, 36, 24, truckRules, 70, 47],
  ['D1', 'Xe khách nhỏ', 'Trên 8 đến 16 chỗ', 'bus', cars, 41, 26, heavyRules, 80, 53],
  ['D2', 'Xe khách trung', 'Trên 16 đến 29 chỗ', 'bus', cars, 41, 26, heavyRules, 80, 53],
  ['D', 'Xe khách lớn', 'Trên 29 chỗ hoặc xe giường nằm', 'bus', cars, 41, 26, heavyRules, 80, 53],
  ['BE', 'Ô tô con kéo rơ moóc', 'Xe hạng B kéo rơ moóc trên 750 kg', 'trailer', cars, 41, 26, heavyRules, 90, 60],
  ['C1E', 'Xe tải trung kéo rơ moóc', 'Xe hạng C1 kéo rơ moóc trên 750 kg', 'trailer', cars, 41, 26, heavyRules, 90, 60],
  ['CE', 'Xe tải nặng và đầu kéo', 'Xe hạng C kéo rơ moóc trên 750 kg', 'trailer', cars, 41, 26, heavyRules, 90, 60],
  ['D1E', 'Xe khách nhỏ kéo rơ moóc', 'Xe hạng D1 kéo rơ moóc trên 750 kg', 'trailer', cars, 41, 26, heavyRules, 90, 60],
  ['D2E', 'Xe khách trung kéo rơ moóc', 'Xe hạng D2 kéo rơ moóc trên 750 kg', 'trailer', cars, 41, 26, heavyRules, 90, 60],
  ['DE', 'Xe khách lớn kéo rơ moóc', 'Rơ moóc trên 750 kg hoặc xe khách nối toa', 'trailer', cars, 41, 26, heavyRules, 90, 60]
];

export const licenses = definitions.map(([id, name, description, group, bank, pass, minutes, quotas, count, laterMinutes]) => ({
  id, name, description, group, bank, quotas,
  current: { count: quotas.reduce((sum, amount) => sum + amount, 1), minutes, pass, critical: true },
  future: { count, minutes: laterMinutes, pass: count * 9 / 10, critical: false }
}));

export const legacy = [
  { id: 'A2', name: 'Mô tô phân khối lớn', suggested: 'A', note: 'Đổi, cấp lại sang hạng A.' },
  { id: 'B1-oto', name: 'Ô tô hạng B1 cũ', suggested: 'B', note: 'Ôn theo hạng B nếu đăng ký thi ô tô. Điều kiện đổi, cấp lại tùy loại bằng B1 đã cấp.' },
  { id: 'B2', name: 'Ô tô hạng B2 cũ', suggested: 'B', note: 'Ôn theo hạng B nếu đăng ký thi ô tô con. Khi đổi, cấp lại bằng B2 cũ có thể chọn hạng B hoặc C1 theo quy định chuyển tiếp.' }
];
