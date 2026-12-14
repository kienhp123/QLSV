# Hệ Thống Triệu Tập & Điểm Danh Sinh Viên MTT64ĐH

Ứng dụng web dành riêng cho **Cố vấn học tập** quản lý danh sách sinh viên lớp **MTT64ĐH** (37 sinh viên), phân công sinh viên tham gia các sự kiện triệu tập của Trường/Khoa/Đoàn, soát lại điểm danh sau sự kiện, xuất file Excel danh sách và thống kê xuất báo cáo PDF chuẩn học vụ.

---

## 🌟 Tính Năng Chính

1. **Quản lý & Tạo sự kiện triệu tập**:
   - Nhập tên sự kiện, ngày diễn ra, thời gian bắt đầu - kết thúc, địa điểm, đơn vị triệu tập, trang phục, ghi chú.
   - **Tích chọn sinh viên thông minh**:
     - Tích chọn theo danh sách lớp MTT64ĐH (37 sinh viên).
     - **Ưu tiên sinh viên ít tham gia nhất**: Tự động xếp những bạn đi ít nhất lên đầu để phân công luân phiên công bằng.
     - Chọn ngẫu nhiên N sinh viên.
     - Chọn theo tổ (Tổ 1: 1-12, Tổ 2: 13-25, Tổ 3: 26-37).
     - Tìm kiếm theo Họ tên hoặc Mã sinh viên (1010xx).

2. **Xuất file Excel (.xlsx)**:
   - Tên file chuẩn hóa theo cấu trúc: `DanhSachTrieuTap_[TenSuKien]_[YYYYMMDD].xlsx` (hoặc `KetQuaDiemDanh_[TenSuKien]_[YYYYMMDD].xlsx` sau khi soát).
   - Nội dung bảng biểu chuẩn văn bản học vụ: Tiêu đề Quốc hiệu, thông tin sự kiện, bảng danh sách sinh viên (STT, MSV, Họ tên, Lớp, Ký tên/Điểm danh, Ghi chú), dòng tổng kết, chữ ký Cố vấn học tập và Đại diện sinh viên.

3. **Soát lại điểm danh sau sự kiện**:
   - Phân loại trạng thái: Có mặt, Vắng có phép, Vắng không phép, Đi muộn.
   - Ghi chú lý do vắng/muộn cho từng sinh viên.
   - Nút nhanh: Đánh dấu tất cả có mặt, xuất Excel kết quả điểm danh thực tế.

4. **Thống kê & Lọc theo khoảng thời gian**:
   - Lọc theo khoảng ngày (Từ ngày ... Đến ngày ...), hoặc chọn nhanh: Tất cả, Tháng này, 30 ngày gần đây, Học kỳ 1, Học kỳ 2.
   - Thống kê tổng quan: Có bao nhiêu sự kiện tổ chức, bao nhiêu lượt sinh viên triệu tập, số lượt có mặt, tỉ lệ chuyên cần trung bình.
   - Bảng tổng hợp chi tiết 37 sinh viên (Số lần triệu tập, Có mặt, Vắng CP, Vắng KP, Tỉ lệ %, Đánh giá chuyên cần).
   - Bấm vào tên bất kỳ sinh viên để xem **Lịch sử chi tiết** các sự kiện em đó đã tham gia.

5. **Xuất báo cáo tổng kết ra PDF (Chuẩn A4)**:
   - Báo cáo tổng hợp số liệu kỳ báo cáo, danh sách sự kiện và bảng thống kê chi tiết toàn bộ sinh viên.
   - Hỗ trợ tiếng Việt đầy đủ với độ nét cao (Retina print quality) và hỗ trợ in trực tiếp.

6. **Sao lưu & Chạy trên GitHub**:
   - Lưu trữ tự động trên trình duyệt (`localStorage`).
   - Tải tệp sao lưu `.json` và nhập lại dữ liệu để chuyển đổi giữa các thiết bị.

---

## 🚀 Hướng Dẫn Chạy & Đưa Lên GitHub Pages

### 1. Chạy trên máy nội bộ (Local)
```bash
npm install
npm run dev
```
Mở trình duyệt tại: `http://localhost:3000`

### 2. Triển khai lên GitHub Pages
1. Đẩy mã nguồn lên repository GitHub của bạn:
   ```bash
   git init
   git add .
   git commit -m "Khoi tao he thong quan ly trieu tap sinh vien MTT64DH"
   git branch -M main
   git remote add origin https://github.com/<tai-khoan-cua-ban>/<ten-repo>.git
   git push -u origin main
   ```
2. Trong cài đặt GitHub Repository -> **Settings** -> **Pages**:
   - Tại mục **Build and deployment**, chọn **GitHub Actions** hoặc dùng nhánh `gh-pages`.
   - Ứng dụng đã được cấu hình đường dẫn tương đối (`base: './'` trong `vite.config.ts`), hoạt động ngay lập tức không bị lỗi đường dẫn tĩnh.

---

## 📋 Danh Sách 37 Sinh Viên Nhóm MTT64ĐH
Đã được nạp sẵn nguyên bản từ tài liệu PDF:
1. 101032 - Đặng Tiến Anh
2. 101033 - Đinh Tuấn Anh
3. 101034 - Lê Thế Anh
4. 101035 - Mai Công Tài Anh
5. 101038 - Nguyễn Tuấn Anh
6. 101039 - Phạm Đức Anh
7. 101040 - Trần Hoàng Anh
8. 101041 - Trịnh Nguyễn Thiên Anh
9. 101043 - Hoàng Đức Bảo
10. 101044 - Lê Văn Công
11. 101046 - Nguyễn Đức Duẩn
12. 101049 - Nguyễn Văn Dương
13. 101051 - Bùi Hải Đăng
14. 101052 - Đỗ Tiến Đạt
15. 101053 - Nguyễn Quang Đạt
16. 101055 - Nguyễn Trung Đức
17. 101056 - Phạm Trung Đức
18. 101057 - Trần Trường Giang
19. 101061 - Bùi Hữu Hoa
20. 101062 - Trần Bá Hoàn
21. 101063 - Vũ Đặng Việt Hoàng
22. 101064 - Lương Văn Hùng
23. 101067 - Nguyễn Trường Hưng
24. 101071 - Hà Duy Mạnh
25. 101074 - Bùi Hoàng Nam
26. 101075 - Bùi Khánh Nam
27. 101082 - Phạm Đức Quyền
28. 101085 - Nguyễn Xuân Sơn
29. 101091 - Giang Quốc Triệu
30. 101093 - Ngô Quang Trường
31. 101095 - Hà Kỳ Tuấn
32. 101096 - Ngô Anh Tuấn
33. 101098 - Nguyễn Anh Tuấn
34. 101099 - Nguyễn Đức Tuấn
35. 101100 - Nguyễn Văn Tuấn
36. 101101 - Vũ Trung Tuyến
37. 101102 - Đoàn Ngọc Vũ
