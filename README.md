# Sát Hạch Việt

Ứng dụng web tiếng Việt để ôn tập và thi thử lý thuyết giấy phép lái xe giai đoạn 2026–2027. Dự án hỗ trợ **15 hạng GPLX**, có thể chọn giữa hai bản của bộ 600 câu hỏi, thi theo mã đề hoặc đề ngẫu nhiên, chấm điểm và xem lại từng câu đã làm.

| Thành phần | Công nghệ |
| --- | --- |
| Giao diện | React, TypeScript, Vite, Lucide và phông Manrope |
| Máy chủ | Node.js 22 trở lên, API HTTP và phục vụ bản build trên cùng tên miền |
| Ngân hàng | JSON và hình WebP đi kèm mã nguồn |
| Tiến độ cá nhân | `localStorage` trong từng trình duyệt, theo địa chỉ website |

**Mô tả GitHub**

> Ôn thi GPLX Việt Nam 2026–2027 cho 15 hạng. Hai nguồn 600 câu, thi thử có đồng hồ và chấm điểm. Node.js, React, TypeScript.

## Nội dung

- [Cài đặt](#cài-đặt)
- [Cách sử dụng](#cách-sử-dụng)
- [Bộ câu hỏi và mã đề](#bộ-câu-hỏi-và-mã-đề)
- [Cấu trúc thi 2026–2027](#cấu-trúc-thi-20262027)
- [Cấu trúc mã nguồn và API](#cấu-trúc-mã-nguồn-và-api)
- [Kiểm tra và cập nhật dữ liệu](#kiểm-tra-và-cập-nhật-dữ-liệu)
- [Phương án công khai dự án](#phương-án-công-khai-dự-án)
- [Nguồn và tài liệu tham chiếu](#nguồn-và-tài-liệu-tham-chiếu)
- [Giấy phép và ghi nhận](#giấy-phép-và-ghi-nhận)

## Cài đặt

Cần [Git](https://git-scm.com/downloads), [Node.js](https://nodejs.org/en/download) phiên bản 22 trở lên và npm đi kèm. Kiểm tra bằng `git --version`, `node --version` và `npm --version`. Python chỉ cần khi nhập lại dữ liệu PDF.

Tải dự án về máy.

```sh
git clone https://github.com/haiquang110/thi-gplx-full.git
cd thi-gplx-full
```

Để cài từ bản phát hành, tải [ZIP mã nguồn v1.0.0](https://github.com/haiquang110/thi-gplx-full/releases/download/v1.0.0/sat-hach-viet-v1.0.0-source.zip), giải nén rồi chạy các lệnh bên dưới trong thư mục đã giải nén. [Trang phát hành v1.0.0](https://github.com/haiquang110/thi-gplx-full/releases/tag/v1.0.0)

### Chạy nhanh trên Windows

Nhấp đúp file [run.bat](run.bat) hoặc chạy lệnh sau trong PowerShell.

```powershell
.\run.bat
```

File sẽ cài thư viện nếu cần, build giao diện và khởi động máy chủ. Mở [http://127.0.0.1:3001](http://127.0.0.1:3001) hoặc địa chỉ hiện trong cửa sổ chạy. Dùng `Ctrl+C` để dừng.

### Chạy chế độ phát triển

```sh
npm ci
npm run dev
```

Mở [http://localhost:5173](http://localhost:5173). Lệnh khởi động cả Vite và máy chủ Node.js. Vite chuyển các yêu cầu `/api` sang cổng 3001. Giao diện tự cập nhật khi sửa mã nguồn.

### Chạy bản đã build

```sh
npm ci --include=dev
npm run build
npm start
```

Mở [http://127.0.0.1:3001](http://127.0.0.1:3001). Máy chủ Node.js phục vụ giao diện đã build và API qua cùng một cổng.

| Biến môi trường | Giá trị mặc định | Cách dùng |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Dùng `0.0.0.0` khi chạy trên nền tảng hosting. |
| `PORT` | `3001` | Đặt cổng cho `npm start`. Khi triển khai, dùng cổng do nền tảng cấp. |
| `EXAM_TOKEN_KEY` | Khóa ngẫu nhiên theo tiến trình | Dùng một giá trị ngẫu nhiên cố định để các phiên thi còn hiệu lực tiếp tục chấm được sau khi máy chủ khởi động lại. |

Nếu cổng phát triển 3001 đã được sử dụng, hãy dừng tiến trình đang dùng cổng hoặc đổi đồng thời cổng backend trong [scripts/dev.mjs](scripts/dev.mjs) và cổng proxy trong [vite.config.js](vite.config.js).

## Cách sử dụng

### 1. Tổng quan và chọn hạng

Mở **Tổng quan**, chọn **Bắt đầu thi thử** hoặc một thẻ hạng bằng. Các bộ lọc **Xe máy**, **Ô tô**, **Xe tải**, **Xe khách** và **Rơ moóc** giúp tìm nhanh. Chọn **Xem tất cả hạng bằng** để mở danh sách đủ 15 hạng.

Hạng B1 hiện hành là mô tô ba bánh. Tra hướng dẫn về A2, B1 ô tô và B2 cũ trong **Quy định thi** để chọn hạng luyện phù hợp. [Danh mục hạng GPLX](https://xaydungchinhsach.chinhphu.vn/tu-1-1-2025-co-nhung-hang-giay-phep-lai-xe-nao-119240812165630751.htm) · [Quy định chuyển tiếp tại Điều 89](https://vanban.org/van-ban/luat-trat-tu-an-toan-giao-thong-duong-bo-2024-36-2024-qh15/dieu-89)

### 2. Thi thử

1. Vào **Thi thử**, chọn hạng và mở màn hình thiết lập đề.
2. Trong **Bộ câu hỏi**, chọn **Bộ Công an** hoặc **Đào Tạo Lái Xe HD**.
3. Chọn **Cấu trúc đề** theo ngày dự thi và chọn mã đề **Ngẫu nhiên** hoặc một mã cố định.
4. Nhấn **Bắt đầu làm bài**. Màn hình hiển thị **Đã làm** và **Còn lại**. Dùng **Câu trước**, **Câu sau** hoặc bảng số câu để di chuyển.
5. Dùng **Đánh dấu** cho câu cần xem lại. Bật **Hiện đáp án đúng** khi muốn luyện có trợ giúp. Công tắc mặc định tắt ở mỗi đề mới.
6. Nhấn **Nộp bài** rồi xác nhận. Hệ thống tự nộp khi hết giờ và ghi lại điểm, thời gian làm bài, kết quả đạt hoặc chưa đạt và câu điểm liệt nếu cấu trúc thi có áp dụng.

Nếu quay về Tổng quan hoặc tải lại trang, dùng **Tiếp tục** để mở bài đang làm. Thời gian được tính từ lúc bắt đầu và tiếp tục trôi trong thời gian rời màn hình.

### 3. Ôn tập câu hỏi và câu điểm liệt

- Vào **Ôn tập câu hỏi**, chọn hạng bằng, bộ câu hỏi và chủ đề. Tìm theo số câu gốc, chẳng hạn `306`, hoặc theo từ khóa trong nội dung.
- Mở một câu, chọn đáp án hoặc nhấn **Xem đáp án**. Bấm hình minh họa để mở ở kích thước đầy đủ.
- Dùng **Lưu câu hỏi** để gom câu cần học lại. Bộ lọc **Câu làm sai** và **Đã lưu** lấy dữ liệu từ các lần ôn và làm bài trên trình duyệt hiện tại.
- Vào **Câu điểm liệt** để luyện các tình huống nguy hiểm thuộc hạng đã chọn. Sau khi mở đáp án, ứng dụng hiển thị ghi chú cho 60 câu điểm liệt của bộ chung và dẫn đến phần giải thích trực tuyến theo số câu cần tra. [Trình ôn Đào Tạo Lái Xe HD](https://daotaolaixehd.com.vn/bodelt/index_3.php?bode=600)

### 4. Xem lại và quản lý lịch sử thi

Trong **Lịch sử thi**, chọn **Xem** để kiểm tra điểm, thời gian, nguồn câu hỏi và đáp án của đề đã làm. Bật **Chỉ câu chưa đúng** để xem các câu sai hoặc bỏ trống. Nút **Thi lại** đưa bạn về màn hình thiết lập theo hạng, nguồn và cấu trúc của bài đã xem.

**Xóa toàn bộ lịch sử** xuất hiện khi có kết quả đã lưu và yêu cầu xác nhận. Ứng dụng lưu tối đa 30 kết quả gần nhất. Lịch sử, bài đang làm và tiến độ được lưu trên trình duyệt, nên địa chỉ localhost, địa chỉ web công khai và trình duyệt khác có dữ liệu lưu riêng.

## Bộ câu hỏi và mã đề

| Tùy chọn | Nội dung | Tài liệu gốc |
| --- | --- | --- |
| **Bộ Công an** (`bocongan`) | Bản mặc định trích từ PDF của Cục CSGT. Đọc đáp án gạch chân, giữ hình biển báo, sa hình và số trang PDF. | [PDF Bộ 600 câu của Cục CSGT](https://csgtmedia.bocongan.gov.vn/upload/services/725823572_600%20c%C3%A2u%20h%E1%BB%8Fi%20d%C3%B9ng%20cho%20s%C3%A1t%20h%E1%BA%A1ch%20GPLX%20c%C6%A1%20gi%E1%BB%9Bi%20%C4%91%C6%B0%E1%BB%9Dng%20b%E1%BB%99.pdf) |
| **Đào Tạo Lái Xe HD** (`daotaolaixehd`) | Bản PDF do Đào Tạo Lái Xe HD đăng tải. Sau khi đối chiếu, cả 600 câu có cùng vị trí đáp án đúng. Ứng dụng lưu riêng số trang, sáu biến thể câu hỏi hoặc phương án và hai hình riêng của bản này. | [Bài giới thiệu và giải thích](https://daotaolaixehd.com.vn/600-cau-hoc-ly-thuyet-thi-lai-xe) · [PDF Google Drive](https://drive.google.com/file/d/19VX-NcLX_RlXMcVR91Pe1g1lT_x3Hrsc/view) · [PDF trên máy chủ Đào Tạo Lái Xe HD](https://daotaolaixehd.com.vn/wp-content/uploads/2025/05/Bo-600-cau-hoi-thi-ly-thuyet-lai-xe_daotaolaixehd.pdf) |

Bộ chung gồm sáu chủ đề. Hạng A1 và A ôn 250 câu, trong đó có 20 câu điểm liệt. Hạng B1 ôn 300 câu, trong đó có 30 câu điểm liệt. Các hạng ô tô, xe tải, xe khách và rơ moóc sử dụng bộ 600 câu, trong đó có 60 câu điểm liệt. [Công văn 2262/CSGT-P5 và hướng dẫn chọn câu](https://xaydungchinhsach.chinhphu.vn/huong-dan-su-dung-bo-600-cau-hoi-dung-de-sat-hach-lai-xe-co-gioi-duong-bo-119250513110514585.htm)

| Chủ đề | Số câu gốc | Tổng |
| --- | --- | ---: |
| Quy định chung và quy tắc giao thông | 1–180 | 180 |
| Văn hóa giao thông, đạo đức, phòng cháy và cứu hộ | 181–205 | 25 |
| Kỹ thuật lái xe | 206–263 | 58 |
| Cấu tạo và sửa chữa | 264–300 | 37 |
| Báo hiệu đường bộ | 301–485 | 185 |
| Sa hình và kỹ năng xử lý tình huống | 486–600 | 115 |

Ứng dụng tạo 20 mã đề cố định mỗi hạng, cho mỗi bộ câu hỏi và mỗi cấu trúc. Ví dụ `B-01` dùng bộ Bộ Công an, `HD-B-01` dùng bản Đào Tạo Lái Xe HD, còn `27-HD-B-01` áp dụng cấu trúc luyện từ 01/03/2027. Chọn **Ngẫu nhiên** để rút đề khác. Mã hiển thị trong ứng dụng là mã đề luyện do dự án tạo.

## Cấu trúc thi 2026–2027

Mỗi ô trong bảng ghi **số câu · thời gian tính bằng phút · số câu đúng tối thiểu**.

| Hạng GPLX | Đến hết 28/02/2027 | Từ 01/03/2027 |
| --- | ---: | ---: |
| A1 | 25 · 19 · 21 | 40 · 27 · 36 |
| A | 25 · 19 · 23 | 40 · 27 · 36 |
| B1 | 25 · 19 · 23 | 50 · 33 · 45 |
| B | 30 · 20 · 27 | 50 · 33 · 45 |
| C1 | 35 · 22 · 32 | 60 · 40 · 54 |
| C | 40 · 24 · 36 | 70 · 47 · 63 |
| D1, D2, D | 45 · 26 · 41 | 80 · 53 · 72 |
| BE, C1E, CE, D1E, D2E, DE | 45 · 26 · 41 | 90 · 60 · 81 |

- Đến hết **28/02/2027**, đề luyện áp dụng tỷ lệ câu theo từng chủ đề và một câu điểm liệt. Nếu trả lời sai hoặc bỏ trống câu này, bài thi chưa đạt dù tổng điểm đủ. [Thông tư 12/2025/TT-BCA](https://vanban.chinhphu.vn/?docid=213022&pageid=27160) · [Cấu trúc theo Công văn 2262/CSGT-P5](https://xaydungchinhsach.chinhphu.vn/cau-truc-bo-de-dung-de-sat-hach-cap-giay-phep-lai-xe-cac-hang-tu-1-6-119250513103938925.htm)
- Từ **01/03/2027**, chế độ luyện áp dụng số câu, thời gian và điểm đạt theo Thông tư 108/2026/TT-BCA. Theo lần đối chiếu ngày **14/12/2026**, ngân hàng và phân bổ câu hỏi chính thức dành riêng cho cấu trúc này chưa được xác minh. Ứng dụng dùng bộ 600 câu hiện hành để luyện theo cấu trúc mới và hiển thị rõ phạm vi này. [Thông tư 108/2026/TT-BCA](https://vanban.chinhphu.vn/?docid=218725&pageid=27160) · [Các mốc thay đổi sát hạch](https://xaydungchinhsach.chinhphu.vn/nhung-diem-moi-trong-sat-hach-lai-xe-119260703113320777.htm)

Phần **Quy định thi** cũng giới thiệu trình tự sát hạch thực hành trong hình và trên đường. Các đề tương tác trong ứng dụng tập trung vào lý thuyết.

## Cấu trúc mã nguồn và API

| Đường dẫn | Vai trò |
| --- | --- |
| [src/](src/) | Giao diện Tổng quan, Thi thử, Ôn tập, Câu điểm liệt, Lịch sử thi và Quy định thi. |
| [server/catalog.mjs](server/catalog.mjs) | Danh sách hạng, mốc áp dụng, định mức chủ đề và nguồn tài liệu. |
| [server/exams.mjs](server/exams.mjs) | Chọn bộ câu hỏi, tạo đề và chấm điểm. |
| [server/index.mjs](server/index.mjs) | Máy chủ Node.js, API, ký phiên thi và phục vụ bản build. |
| [data/questions.json](data/questions.json) | Bộ câu hỏi gốc và tập câu theo hạng. |
| [data/daotaolaixehd.json](data/daotaolaixehd.json) | Trang PDF và biến thể nội dung của bản Đào Tạo Lái Xe HD. |
| [data/critical-explanations.json](data/critical-explanations.json) | Ghi chú học cho 60 câu điểm liệt. |
| [public/](public/) | Hình câu hỏi, phông chữ và ảnh trang Tổng quan. |
| [scripts/import_questions.py](scripts/import_questions.py) | Nhập và đối chiếu hai bản PDF của bộ câu hỏi. |
| [CODEX.md](CODEX.md) | Báo cáo phạm vi dự án, vận hành và kiểm tra bàn giao. |

| Phương thức | Đường dẫn | Dữ liệu chính |
| --- | --- | --- |
| `GET` | `/api/catalog` | Danh mục hạng, nguồn câu hỏi và cấu trúc đề. |
| `GET` | `/api/questions` | `license`, `bankSource`, `category`, `q`, `page`, `ids` tùy bộ lọc. |
| `GET` | `/api/questions/:id` | Số câu gốc, hạng `license` và nguồn `bankSource`. |
| `POST` | `/api/exams` | `license`, `edition` (`current` hoặc `future`), `bankSource` và `paper` từ 0 đến 20. Mã `0` lấy đề ngẫu nhiên. |
| `POST` | `/api/exams/grade` | `token` phiên thi, `answers` ánh xạ số câu gốc sang chỉ số đáp án từ 0, và thời gian `duration` tính bằng giây. |

Muốn xem danh sách câu của một hạng, thử [API ôn hạng A1 trên localhost](http://127.0.0.1:3001/api/questions?license=A1&bankSource=bocongan).

## Kiểm tra và cập nhật dữ liệu

```sh
npm test
npm run build
```

Bộ kiểm tra Node.js bao gồm tính toàn vẹn của 600 câu, hình minh họa, hai nguồn PDF, số câu và phân bổ nhóm của đề cố định cho 15 hạng, điểm đạt và cách xử lý điểm liệt.

Ngân hàng và hình đã có trong repo. Khi cần nhập lại, tải bản PDF của Cục CSGT, PDF Công văn 2262/CSGT-P5 và bản PDF của Đào Tạo Lái Xe HD từ các nguồn bên dưới. Đặt tên như trong lệnh rồi chạy với Python 3.

```sh
python -m pip install PyMuPDF Pillow
python scripts/import_questions.py bo-600-cau.pdf cong-van-2262.pdf --reference-pdf daotaolaixehd.pdf
```

Script xuất `data/questions.json` và `public/questions/`. Tùy chọn `--reference-pdf` đối chiếu đáp án, tạo bản đồ trang và xuất biến thể của bản thứ hai vào `data/daotaolaixehd.json` và `public/questions-daotaolaixehd/`. Sau mỗi lần nhập lại, chạy kiểm tra và đối chiếu dữ liệu với tài liệu công bố trước khi phát hành.

## Phương án công khai dự án

### Công khai mã nguồn trên GitHub

1. Repo [haiquang110/thi-gplx-full](https://github.com/haiquang110/thi-gplx-full) đã ở chế độ **Public**. Nhánh phát hành mã nguồn là `main`.
2. Điền nội dung ở mục **Mô tả GitHub** vào phần **About → Description**. Có thể dùng các chủ đề `gplx`, `driving-test`, `nodejs`, `react` và `typescript`.
3. Commit mã nguồn, `package-lock.json`, dữ liệu câu hỏi và assets đi kèm. Các thư mục cài đặt, cache và bản build được loại trừ bởi [.gitignore](.gitignore). Khóa `EXAM_TOKEN_KEY` được cấu hình trên môi trường chạy.

[Hướng dẫn cấu hình quyền hiển thị repo của GitHub](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)

### Đưa ứng dụng lên web bằng Render

Dùng một **Web Service** để phục vụ cả trang React đã build và API Node.js. GitHub Pages phù hợp cho trang tài liệu tĩnh. Luồng tạo và chấm đề của ứng dụng cần một dịch vụ Node.js. [Tài liệu Render Web Services](https://render.com/docs/web-services) · [Tài liệu GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

| Cài đặt trên Render | Giá trị |
| --- | --- |
| Repository | `haiquang110/thi-gplx-full` |
| Branch | Nhánh mặc định của repo |
| Runtime | Node.js 22 trở lên |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/api/catalog` |
| Environment Variables | `HOST=0.0.0.0` và một giá trị `EXAM_TOKEN_KEY` ngẫu nhiên, cố định. Render cấp `PORT`. |

Sau khi có URL HTTPS, kiểm tra trang Tổng quan, `/api/catalog`, hình của hai nguồn, thao tác đổi nguồn, luồng nộp bài và xem lịch sử trên điện thoại. Sau khi xác nhận hoạt động, đặt URL web vào mục **Website** trong GitHub About và cập nhật README với địa chỉ chính thức.

## Nguồn và tài liệu tham chiếu

| Nguồn | Dùng trong dự án |
| --- | --- |
| [Danh mục văn bản Cục CSGT](https://csgt.bocongan.gov.vn/index.php/van-ban) · [PDF Bộ 600 câu](https://csgtmedia.bocongan.gov.vn/upload/services/725823572_600%20c%C3%A2u%20h%E1%BB%8Fi%20d%C3%B9ng%20cho%20s%C3%A1t%20h%E1%BA%A1ch%20GPLX%20c%C6%A1%20gi%E1%BB%9Bi%20%C4%91%C6%B0%E1%BB%9Dng%20b%E1%BB%99.pdf) | Câu hỏi, đáp án và hình minh họa của bộ hiện hành. |
| [PDF Công văn 2262/CSGT-P5](https://csgtmedia.bocongan.gov.vn/upload/services/2071319603_H%C6%B0%E1%BB%9Bng%20d%E1%BA%ABn%20s%E1%BB%AD%20d%E1%BB%A5ng%20b%E1%BB%99%20c%C3%A2u%20h%E1%BB%8Fi%20s%C3%A1t%20h%E1%BA%A1ch%20GPLX%20%28CV%202262.07.5.2025%29.pdf) · [Hướng dẫn trên Cổng Chính phủ](https://xaydungchinhsach.chinhphu.vn/huong-dan-su-dung-bo-600-cau-hoi-dung-de-sat-hach-lai-xe-co-gioi-duong-bo-119250513110514585.htm) | Phụ lục 250 câu A1/A, 300 câu B1, danh sách điểm liệt và phân bổ câu theo hạng. |
| [Luật số 36/2024/QH15](https://vanban.chinhphu.vn/?docid=211194&pageid=27160) · [Toàn văn](https://xaydungchinhsach.chinhphu.vn/toan-van-luat-trat-tu-an-toan-giao-thong-duong-bo-119240909105718285.htm) | Quy tắc giao thông và phần tra cứu hạng bằng, gồm các quy định chuyển tiếp. |
| [Thông tư 12/2025/TT-BCA](https://vanban.chinhphu.vn/?docid=213022&pageid=27160) · [Thông tư 108/2026/TT-BCA](https://vanban.chinhphu.vn/?docid=218725&pageid=27160) | Số câu, thời gian, điểm đạt và mốc áp dụng của hai cấu trúc thi. |
| [Đào Tạo Lái Xe HD](https://daotaolaixehd.com.vn/600-cau-hoc-ly-thuyet-thi-lai-xe) · [Trình ôn có giải thích](https://daotaolaixehd.com.vn/bodelt/index_3.php?bode=600) · [Bản PDF trên Google Drive](https://drive.google.com/file/d/19VX-NcLX_RlXMcVR91Pe1g1lT_x3Hrsc/view) | Bản câu hỏi tham khảo thứ hai và lối dẫn đến lời giải theo số câu. Ghi chú nội bộ cho 60 câu điểm liệt được biên soạn dựa trên đề gốc và quy tắc liên quan. |
| [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope) · [Giấy phép phông chữ](public/fonts/OFL-Manrope.txt) · [Lucide](https://lucide.dev/) | Phông chữ và biểu tượng giao diện. |

Ảnh trang Tổng quan [road-hero.webp](public/road-hero.webp) được tạo bằng ImageGen với nội dung một ô tô trắng đi trên đường cong ven rừng nhìn từ trên cao.

<details>
<summary>Prompt tạo ảnh Tổng quan</summary>

> Wide landscape dashboard hero photograph for a Vietnamese driving theory learning website. Refined realistic automotive editorial photography from a high oblique drone angle: a single ivory white modern compact SUV with dark panoramic roof turning along a pristine curving asphalt road with delicate twin pale white lane markings, a dense Pacific Asian emerald-green pine forest bordering the outer edge. Focus the entire composition, curve and car on the RIGHT HALF, leave the LEFT HALF near-black dark evergreen forest and atmospheric shadow with no detail for a text overlay. Car in the lower right third, visible but surrounded by the scale of the road and landscape. Dark moody emerald and charcoal color grade, natural soft late-afternoon light and clear realistic details. No people, no buildings, no logos, no words, no signage, no graphic elements. Panoramic composition intended for a 3.6:1 horizontal crop.

</details>

## Giấy phép và ghi nhận

Quang ([haiquang110](https://github.com/haiquang110), ʟᴀᴢᴀɴᴅᴏᴠᴇʀɪᴅᴇ) duy trì dự án và được ghi tên trong thông báo bản quyền. **Claude (Anthropic)** và **Codex (OpenAI)** được ghi nhận là công cụ AI hỗ trợ phát triển.

Mã nguồn Sát Hạch Việt thuộc phạm vi cấp phép của dự án được phát hành theo [giấy phép MIT](LICENSE). Bạn có thể sử dụng, sửa đổi và phân phối lại mã nguồn khi giữ kèm thông báo bản quyền và văn bản giấy phép.

Ngân hàng câu hỏi và hình minh họa được ghi nhận tại mục [Nguồn và tài liệu tham chiếu](#nguồn-và-tài-liệu-tham-chiếu). Phông Manrope đi kèm [giấy phép SIL Open Font License](public/fonts/OFL-Manrope.txt).
