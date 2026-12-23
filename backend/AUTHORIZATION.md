# Ma trận quyền của API

Phạm vi là 111 khai báo HTTP trong 28 controller nghiệp vụ. Số trong ngoặc là số khai báo, kể cả các đường dẫn cùng chức năng. Bảng mô tả chính sách cần duy trì. Mức kiểm thử được ghi riêng ở cuối.

Spring Security yêu cầu đăng nhập theo mặc định. Dữ liệu lớp công khai vẫn yêu cầu đăng nhập. Các ngoại lệ gồm danh mục GET dưới `/api/public/`, các thao tác xác thực liệt kê bên dưới và GET `/actuator/health`. Các đường dẫn actuator khác bị từ chối.

| Nhóm controller | Quyền đọc và ghi |
|---|---|
| Auth (9), OAuth (3) | Cho phép đăng ký, đăng nhập, yêu cầu và đặt lại mật khẩu, làm mới, bắt đầu OAuth, callback và đổi mã theo thông tin xác thực tương ứng. Đọc phiên, đăng xuất và đổi mật khẩu áp dụng cho chính tài khoản đang đăng nhập. |
| Bank (4), PublicUniversity (1), Week (1) | Cho phép đọc danh mục và QR công khai. |
| User (4), Interest (2) | Được tìm người dùng, xem hồ sơ và tài liệu được chia sẻ theo phạm vi đọc. Chỉ chính chủ sửa hồ sơ, đọc hoặc thay đổi sở thích. |
| Class (7) | Tạo lớp cho mình, xem lớp đã tham gia, xem dữ liệu nội bộ khi là thành viên. Tự vào lớp công khai hoặc gửi yêu cầu vào lớp riêng. Thành viên thường được rời lớp. Admin sửa thông tin lớp. Chỉ chủ lớp đổi chế độ riêng tư hoặc xóa lớp. |
| ClassUser (4) | Xem quyền của mình trong lớp được xem. Thành viên xem danh sách lớp. Thêm và xóa theo quy tắc quản lý thành viên bên dưới. |
| ClassUserRequest (5) | Người gửi xem và hủy yêu cầu của mình. Người quản lý thành viên xem danh sách lớp, duyệt hoặc từ chối yêu cầu trong lớp đó. |
| ClassRoleAndPermission (2) | Thành viên xem danh sách quyền. Admin phân quyền cho thành viên thường khác. Chỉ chủ lớp có quyền cấp hoặc thay đổi vai trò admin của người khác. |
| Directory (4) | Đọc khi được xem lớp. Tạo cần quyền quản lý thư mục. Đổi tên và xóa theo quyền trên từng thư mục. Xóa kèm tài liệu phải đủ quyền trên cả tài liệu. |
| Document (10) | Đọc danh sách, chi tiết, tải, xem file và lấy URL xem trước theo quyền đọc. Tải lên cần tư cách thành viên và thư mục đúng lớp. Sửa, xóa đơn hoặc theo lô theo quyền trên từng tài liệu. |
| DocumentMetadata (2), DocumentTag (3) | Đọc theo tài liệu. Sửa metadata hoặc gán nhãn cần quyền quản lý tài liệu đó. Trích xuất nhãn yêu cầu phiên hợp lệ. |
| DocumentBookmark (3), DocumentDownload (3), DocumentView (3) | Ghi hoạt động cho chính mình trên tài liệu được xem. Tra cứu theo tài liệu cần quyền đọc. Danh sách cá nhân thuộc người đăng nhập. |
| Topic (4), Tag (3) | Người đăng nhập xem danh mục. Thao tác quản trị danh mục dành cho ID trong `APP_CATALOG_MANAGER_IDS`. Xử lý nhãn nội bộ khi lập chỉ mục tách khỏi API tạo nhãn. |
| Friend (8), Following (5), Follower (4) | Đọc danh sách và thống kê được chia sẻ. Trạng thái, bạn chung, kết bạn qua theo dõi, hủy quan hệ và gỡ người theo dõi sử dụng người đăng nhập làm một bên của quan hệ. |
| Search (4), Recommendation (2), ClassSuggestion (1), FriendSuggestion (1) | Trả kết quả theo phạm vi được xem. Cá nhân hóa theo người đăng nhập. Chỉ chủ lịch sử được xem, xóa từng mục hoặc xóa toàn bộ lịch sử của mình. |
| Rag (9) | Hỏi đáp và xem lịch sử theo phạm vi toàn cục, lớp hoặc tài liệu đúng lớp. Giới hạn truy xuất theo quyền đọc. Chỉ thao tác trên lịch sử của chính mình. |

## Quyền trong một lớp

- `CLASS_MEMBER` chỉ được sử dụng các quyền được cấp trong chính lớp đó. Ba quyền `MANAGE_DOCUMENT`, `MANAGE_DIRECTORY`, `MANAGE_MEMBER` độc lập. `CLASS_ADMIN` có cả ba. Chủ lớp được xác định bằng quan hệ sở hữu lớp.
- Người tạo còn là thành viên được quản lý nội dung của mình. Người được ủy quyền được quản lý nội dung tương ứng của thành viên thường khác, trừ nội dung của chủ lớp hoặc admin. Admin được quản lý nội dung trong lớp. Từ chối khi không xác định được người tạo ở bước xét quyền trên từng mục.
- Người quản lý thành viên được thêm thành viên có yêu cầu chờ duyệt và gỡ thành viên thường không có quyền ủy quyền. Gỡ người đã được ủy quyền cần admin. Gỡ admin cần chủ lớp. Không gỡ chủ lớp hoặc admin cuối cùng.
- Cấm tự cập nhật vai trò hoặc quyền, kể cả chủ lớp. Khi ghi quyền, kiểm tra lại tư cách admin sau khi khóa lớp. Chỉ ánh xạ `role` và `permissions`, bỏ qua giá trị null.

## Vận hành và kiểm chứng

Nhật ký INFO của `AdministrationAudit` ghi thao tác quản trị lớp, thành viên, từ chối yêu cầu và danh mục sau khi giao dịch thành công. Duyệt yêu cầu được ghi là `member.add`. `targetId` chỉ người dùng, yêu cầu hoặc mục danh mục tùy thao tác. `authority` ghi quyền sau khi thay đổi. Không ghi token hay nội dung tài liệu. Đây là log ứng dụng, cần cấu hình lưu trữ tại môi trường triển khai.

Chạy từ thư mục backend bằng PowerShell với Java 21.

```powershell
.\gradlew.bat test --tests "com.mezon.classmanagement.backend.config.*" --offline --console=plain --tests "*ClassUserServiceTest" --tests "*SearchServiceRegressionTest" --tests "*ForgotPasswordAuthTest" --tests "*DirectoryServiceTest" --tests "*DocumentServiceTest" --tests "*FriendServiceTest" --tests "*FollowingServiceTest" --tests "*FollowerServiceTest" --tests "*ClassSuggestionServiceTest" --tests "*FriendSuggestionServiceTest"
```

Các bài kiểm thử dùng dữ liệu giả lập và Spring Security để kiểm tra xác thực, phân quyền theo lớp, quyền sở hữu, thu hồi quyền, thay đổi vai trò, danh mục và các dịch vụ liên quan. Bài kiểm tra khóa xác nhận thứ tự gọi repository bằng mock. Chưa kiểm chứng tranh chấp thực trên PostgreSQL, lưu log ở môi trường triển khai hoặc từng đường dẫn qua HTTP. Không dùng số khai báo API làm độ bao phủ kiểm thử.
