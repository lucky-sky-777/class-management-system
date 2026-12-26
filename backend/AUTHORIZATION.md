# Ma trận quyền của API

Phạm vi là 118 khai báo HTTP trong 29 controller nghiệp vụ. Số trong ngoặc tính cả các đường dẫn cùng chức năng. Danh sách [quyền theo phương thức và đường dẫn](src/test/resources/authorization-routes.txt) được đối chiếu với Spring MVC khi kiểm thử.

Spring Security yêu cầu đăng nhập theo mặc định, kể cả khi xem lớp công khai. Ngoại lệ gồm sáu khai báo GET danh mục và QR trong danh sách, các thao tác xác thực công khai và GET `/actuator/health`. OAuth chỉ mở cho Google và Mezon. Thêm URL dưới `/api/public/` không tự cấp quyền công khai. Các đường dẫn actuator khác bị từ chối.

| Nhóm controller | Quyền đọc và ghi |
|---|---|
| Auth (9), OAuth (3) | Cho phép đăng ký, đăng nhập, yêu cầu và đặt lại mật khẩu, làm mới, bắt đầu OAuth, callback và đổi mã theo thông tin xác thực tương ứng. Đọc phiên, đăng xuất và đổi mật khẩu áp dụng cho chính tài khoản đang đăng nhập. |
| Bank (4), PublicUniversity (1), Week (1) | Cho phép đọc danh mục và QR công khai. |
| User (4), Interest (2) | Được tìm người dùng, xem hồ sơ và tài liệu được chia sẻ theo phạm vi đọc. Chỉ chính chủ sửa hồ sơ, đọc hoặc thay đổi sở thích. |
| Class (7) | Tạo lớp cho mình, xem lớp đã tham gia, xem dữ liệu nội bộ khi là thành viên. Tự vào lớp công khai hoặc gửi yêu cầu vào lớp riêng. Thành viên thường được rời lớp. Admin sửa thông tin lớp. Chỉ chủ lớp đổi chế độ riêng tư hoặc xóa lớp. |
| ClassUser (4) | Xem quyền của mình trong lớp được xem. Thành viên xem danh sách lớp. Thêm và xóa theo quy tắc quản lý thành viên bên dưới. |
| ClassUserRequest (5), ClassUserRequest_Refactor (5) | Người gửi xem và hủy yêu cầu của mình. URL cũ trả lịch sử cá nhân toàn bộ lớp, URL mới giới hạn theo lớp. Người quản lý thành viên xem danh sách lớp, duyệt hoặc từ chối yêu cầu đang chờ trong lớp đó. |
| ClassRoleAndPermission (2) | Thành viên xem danh sách quyền. Admin phân quyền cho thành viên thường khác. Chỉ chủ lớp có quyền cấp hoặc thay đổi vai trò admin của người khác. |
| Directory (4) | Đọc khi được xem lớp. Tạo cần quyền quản lý thư mục. Đổi tên và xóa theo quyền trên từng thư mục. Xóa kèm tài liệu phải đủ quyền trên cả tài liệu. |
| Document (11) | Đọc danh sách, chi tiết, tải, xem file và lấy URL xem trước theo quyền đọc. Tải lên cần tư cách thành viên và thư mục đúng lớp. Thử lại tệp lỗi, sửa, xóa đơn hoặc theo lô theo quyền trên từng tài liệu. |
| DocumentMetadata (2), DocumentTag (3) | Đọc theo tài liệu. Sửa metadata hoặc gán nhãn cần quyền quản lý tài liệu đó. Trích xuất nhãn yêu cầu phiên hợp lệ. |
| DocumentBookmark (3), DocumentDownload (3), DocumentView (4) | Ghi hoạt động cho chính mình trên tài liệu được xem. Tra cứu theo tài liệu cần quyền đọc. Danh sách cá nhân thuộc người đăng nhập. |
| Topic (4), Tag (3) | Người đăng nhập xem danh mục. Thao tác quản trị danh mục dành cho ID trong `APP_CATALOG_MANAGER_IDS`. Xử lý nhãn nội bộ khi lập chỉ mục tách khỏi API tạo nhãn. |
| Friend (8), Following (5), Follower (4) | Đọc danh sách và thống kê được chia sẻ. Trạng thái, bạn chung, kết bạn qua theo dõi, hủy quan hệ và gỡ người theo dõi sử dụng người đăng nhập làm một bên của quan hệ. |
| Search (4), Recommendation (2), ClassSuggestion (1), FriendSuggestion (1) | Trả kết quả theo phạm vi được xem. Cá nhân hóa theo người đăng nhập. Chỉ chủ lịch sử được xem, xóa từng mục hoặc xóa toàn bộ lịch sử của mình. |
| Rag (9) | Hỏi đáp và xem lịch sử theo phạm vi toàn cục, lớp hoặc tài liệu đúng lớp. Giới hạn truy xuất theo quyền đọc. Chỉ thao tác trên lịch sử của chính mình. |

## Quyền trong một lớp

- `CLASS_MEMBER` chỉ được sử dụng các quyền được cấp trong chính lớp đó. Ba quyền `MANAGE_DOCUMENT`, `MANAGE_DIRECTORY`, `MANAGE_MEMBER` độc lập. `CLASS_ADMIN` có cả ba. Chủ lớp được xác định bằng quan hệ sở hữu lớp.
- Người tạo còn là thành viên được quản lý nội dung của mình. Người được ủy quyền được quản lý nội dung tương ứng của thành viên thường khác, trừ nội dung của chủ lớp hoặc admin. Admin được quản lý nội dung trong lớp. Từ chối khi không xác định được người tạo ở bước xét quyền trên từng mục.
- Người quản lý thành viên được thêm thành viên có yêu cầu chờ duyệt và gỡ thành viên thường không có quyền ủy quyền. Gỡ người đã được ủy quyền cần admin. Gỡ admin cần chủ lớp. Không gỡ chủ lớp hoặc admin cuối cùng.
- Cấm tự cập nhật vai trò hoặc quyền, kể cả chủ lớp. Khi ghi quyền, kiểm tra lại tư cách admin sau khi khóa lớp. Chỉ ánh xạ `role` và `permissions`, bỏ qua giá trị null.

Khi cập nhật lớp, quyền hoặc thành viên, dịch vụ khóa dòng lớp trước khi kiểm tra lại quyền quyết định thao tác. Việc tự vào lớp phụ thuộc chế độ công khai tại thời điểm giữ khóa. Dịch vụ đối chiếu người thao tác với danh tính trong phiên. Thành viên tự rời lớp qua thao tác rời lớp riêng.

## Cách đọc danh sách quyền

- `PUBLIC` cho phép đi qua bộ lọc đăng nhập, các điều kiện riêng của đăng nhập, OAuth và đặt lại mật khẩu vẫn áp dụng. `AUTH` yêu cầu phiên hợp lệ. `SELF` chỉ áp dụng cho người đăng nhập. Xóa lịch sử RAG cá nhân giới hạn theo chủ lịch sử và phạm vi được chọn, kể cả khi đã rời lớp.
- `VISIBLE`, `CLASS_READ`, `DOCUMENT_READ` giới hạn theo dữ liệu được chia sẻ, lớp hoặc tài liệu được xem. `SELF_CLASS` và `SELF_DOCUMENT` kết hợp quyền đọc với danh tính chủ dữ liệu.
- `JOIN`, `MEMBER`, `MANAGE_MEMBER`, `ADMIN_OR_OWNER` và `OWNER` áp dụng quy tắc gia nhập, thành viên và quản trị lớp ở trên. `CATALOG` dùng danh sách quản trị danh mục.
- `MANAGE_DIRECTORY` dùng khi tạo thư mục. `DIRECTORY_ITEM` và `DOCUMENT_ITEM` xét từng đối tượng, kể cả khi thao tác theo lô.

## Tác vụ nền

- Lịch sử tìm kiếm dùng ID đã xác thực ở dịch vụ tìm kiếm trước khi chuyển sang luồng bất đồng bộ. Gửi OTP và cập nhật vector dùng dữ liệu từ luồng nghiệp vụ tương ứng.
- Khi tải lên, dịch vụ kiểm tra người tạo, thành viên và thư mục trong lớp. Liên kết thư mục được ghi trong giao dịch tạo tài liệu. Tác vụ định kỳ phát công việc từ outbox và thu hồi các lượt tải dở dang.
- Consumer RabbitMQ chỉ nhận xử lý tài liệu đang tải, chưa có lượt xử lý, khớp ID, lớp, đường dẫn lưu trữ và tên tệp đã ghi. Khi triển khai, kiểm tra các tác vụ đang chờ có đủ thông tin này. Thông điệp không khớp sẽ bị bỏ qua.

## Vận hành và kiểm chứng

Nhật ký INFO của `AdministrationAudit` ghi thao tác quản trị lớp, thành viên, từ chối yêu cầu và danh mục sau khi giao dịch thành công. Duyệt yêu cầu được ghi là `member.add`. `targetId` chỉ người dùng, yêu cầu hoặc mục danh mục tùy thao tác. `authority` ghi quyền sau khi thay đổi. Không ghi token hay nội dung tài liệu. Đây là log ứng dụng, cần cấu hình lưu trữ tại môi trường triển khai.

Chạy từ thư mục backend bằng PowerShell với Java 21. Để chạy cả kiểm thử giao dịch, đặt `LOGIC_TEST_JDBC_URL`, `LOGIC_TEST_USER` và `LOGIC_TEST_PASSWORD` trỏ đến PostgreSQL dành riêng cho kiểm thử. Tài khoản cần quyền tạo schema. Mỗi lần chạy tạo và dọn một schema ngẫu nhiên. Thiếu URL sẽ bỏ qua nhóm PostgreSQL.

```powershell
.\gradlew.bat test --offline --console=plain --tests "com.mezon.classmanagement.backend.config.*" --tests "*ClassUserServiceTest" --tests "*SearchServiceRegressionTest" --tests "*ForgotPasswordAuthTest" --tests "*DirectoryServiceTest" --tests "*DocumentServiceTest" --tests "*FriendServiceTest" --tests "*FollowingServiceTest" --tests "*FollowerServiceTest" --tests "*ClassSuggestionServiceTest" --tests "*FriendSuggestionServiceTest" --tests "*LogicPostgresTest" --tests "*ExceptionResponseTest"
```

`AuthorizationRoutesTest` đối chiếu phương thức và URL, gửi yêu cầu ẩn danh và có JWT giả lập qua Spring Security. Interceptor kết thúc yêu cầu ngay sau khi Spring chọn handler. Mã 204 trong bài kiểm thử chỉ xác nhận đã qua bộ lọc. Các nhãn ngoài `PUBLIC` mô tả chính sách nghiệp vụ, được kiểm tra theo tình huống trong các bài HTTP và service riêng.

`LogicPostgresTest` kiểm chứng giao dịch, thu hồi quyền, xử lý đồng thời, giới hạn dữ liệu và điều kiện nhận công việc trên PostgreSQL. Bộ này dùng dữ liệu mẫu và mô phỏng dịch vụ bên ngoài. Chưa kiểm chứng mọi tổ hợp vai trò trên từng API, hạ tầng RabbitMQ/S3 hoặc lưu trữ log ở môi trường triển khai.
