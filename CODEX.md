# Báo cáo dự án Sát Hạch Việt

## Tổng quan

Sát Hạch Việt là ứng dụng web tiếng Việt để ôn tập và thi thử lý thuyết giấy phép lái xe. Backend dùng Node.js, frontend dùng React, TypeScript và Vite. Ứng dụng chạy cục bộ trên máy tính và có giao diện thích ứng cho điện thoại.

## Chạy trên Windows

1. Cài Node.js 22 trở lên kèm npm.
2. Nhấp đúp [run.bat](run.bat) hoặc chạy `.\run.bat` trong PowerShell. File sẽ cài thư viện ở lần đầu, build giao diện và khởi động máy chủ.
3. Mở [http://127.0.0.1:3001](http://127.0.0.1:3001) hoặc địa chỉ in trong cửa sổ chạy. Dùng `Ctrl+C` để dừng máy chủ.

Để phát triển với tính năng tự tải lại giao diện, chạy `npm ci`, sau đó `npm run dev` và mở [http://localhost:5173](http://localhost:5173).

## Chức năng đã hoàn thành

| Hạng mục | Kết quả |
| --- | --- |
| Hạng giấy phép | A1, A, B1, B, C1, C, D1, D2, D, BE, C1E, CE, D1E, D2E và DE. Có hướng dẫn chuyển tiếp cho A2, B1 ô tô và B2 cũ. |
| Ngân hàng | Chọn bản Bộ Công an hoặc Đào Tạo Lái Xe HD. Mỗi bản có 600 câu với đáp án, hình minh họa và 60 câu điểm liệt. Tập ôn A1/A có 250 câu. Tập ôn B1 có 300 câu. |
| Thi thử | Có đề ngẫu nhiên và 20 mã đề luyện cố định mỗi hạng cho từng cấu trúc. Hiển thị thời gian đã làm và còn lại, có đánh dấu câu, bật tắt hiện đáp án đúng, chấm điểm và xem lại bài. |
| Ôn tập | Tìm theo số hoặc nội dung câu hỏi, lọc theo hạng và chủ đề, lưu câu hỏi, ôn lại câu làm sai. Sau khi mở đáp án hoặc xem lại đề, hiển thị giải thích cho 60 câu điểm liệt và tài liệu giải thích trực tuyến cho cả bộ. |
| Tiến độ | Lưu bài đang làm, câu hỏi đã lưu và tối đa 30 kết quả gần nhất trên trình duyệt hiện tại. Có thể xóa toàn bộ lịch sử thi từ trang Lịch sử thi. |

## Phạm vi dữ liệu 2026–2027

- Đến hết **28/02/2027**, đề luyện dùng phân bổ theo chủ đề và quy tắc một câu điểm liệt của bộ đề hiện hành. [Thông tư 12/2025/TT-BCA](https://vanban.chinhphu.vn/?docid=213022&pageid=27160) · [Hướng dẫn Công văn 2262/CSGT-P5](https://xaydungchinhsach.chinhphu.vn/huong-dan-su-dung-bo-600-cau-hoi-dung-de-sat-hach-lai-xe-co-gioi-duong-bo-119250513110514585.htm)
- Từ **01/03/2027**, chế độ luyện dùng số câu, thời gian và điểm đạt theo Thông tư 108/2026/TT-BCA. Theo lần đối chiếu ngày 14/12/2026, ngân hàng và phân bổ câu hỏi chính thức dành riêng cho cấu trúc mới chưa được xác minh, nên ứng dụng tiếp tục lấy câu luyện từ bộ 600 hiện hành và ghi rõ điều này trong giao diện. [Thông tư 108/2026/TT-BCA](https://vanban.chinhphu.vn/?docid=218725&pageid=27160)
- Các mã đề được ứng dụng tạo để luyện. Phần sát hạch thực hành được giới thiệu trong trang Quy định thi. Bộ câu hỏi được trích từ tài liệu công bố của Cục CSGT. [Danh mục văn bản Cục CSGT](https://csgt.bocongan.gov.vn/index.php/van-ban)
- Ghi chú cho 60 câu điểm liệt được biên soạn theo câu gốc, đáp án và quy tắc giao thông liên quan. Đào Tạo Lái Xe HD được dẫn như một tài liệu ôn tập tham khảo. [Luật Trật tự, an toàn giao thông đường bộ](https://vanban.chinhphu.vn/?docid=211194&pageid=27160) · [Trang giải thích 600 câu](https://daotaolaixehd.com.vn/600-cau-hoc-ly-thuyet-thi-lai-xe) · [PDF trên Google Drive](https://drive.google.com/file/d/19VX-NcLX_RlXMcVR91Pe1g1lT_x3Hrsc/view)

## Cấu trúc dự án

| Tệp hoặc thư mục | Vai trò |
| --- | --- |
| [src/](src/) | Dashboard, luồng thi, ôn tập, lịch sử và quy định. |
| [server/catalog.mjs](server/catalog.mjs) | Danh mục hạng, cấu trúc đề và nguồn tham chiếu. |
| [server/exams.mjs](server/exams.mjs) | Chọn câu hỏi theo hạng và chấm điểm. |
| [server/index.mjs](server/index.mjs) | Phục vụ giao diện sau khi build và API danh mục, câu hỏi, tạo đề, nộp bài. |
| [data/questions.json](data/questions.json) | Ngân hàng câu hỏi, đáp án và ID câu theo phụ lục. |
| [data/daotaolaixehd.json](data/daotaolaixehd.json) | Số trang và các câu hoặc hình có biến thể trong bản PDF Đào Tạo Lái Xe HD. |
| [data/critical-explanations.json](data/critical-explanations.json) | Ghi chú ôn tập cho 60 câu điểm liệt, tra theo số câu gốc. |
| [public/questions/](public/questions/) | Hình minh họa trích từ PDF chính thức. |
| [scripts/import_questions.py](scripts/import_questions.py) | Trích xuất dữ liệu từ bộ 600 câu và Công văn 2262/CSGT-P5. |

Khi có tài liệu công bố cho ngân hàng 2027, cần xác minh nguồn, cấu trúc đề và quy tắc chọn câu rồi cập nhật dữ liệu cùng các bài kiểm tra. Script nhập hiện tại xử lý định dạng của bộ 600 câu và Công văn 2262.

## Kiểm tra bàn giao

- `npm run build` kiểm tra TypeScript và tạo bản chạy trong `dist/`.
- `npm test` có 19 bài kiểm tra về hai bản ngân hàng, hình ảnh, đề của 15 hạng và quy tắc chấm.
- Đã thử luồng chọn hạng, bắt đầu đề, tải lại bài đang làm, nộp bài, xem đáp án, lưu câu và xem lịch sử trên trình duyệt. Đã kiểm tra giao diện trên kích thước máy tính và điện thoại.

Chi tiết phát triển và cách nhập lại dữ liệu có trong [README.md](README.md).
