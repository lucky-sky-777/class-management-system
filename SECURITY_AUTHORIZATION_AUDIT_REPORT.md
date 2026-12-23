# Báo cáo Kiểm toán Bảo mật: Leo thang Đặc quyền & Ràng buộc Phân quyền

- **Phạm vi kiểm toán:** Toàn bộ mã nguồn Backend (Spring Boot — 41 RestController, ~220 endpoint, Service, Repository, Security, Config, OAuth2) và phần kiểm soát truy cập/hiển thị phía Frontend (React/TypeScript) của dự án **ClassManagement**.
- **Ngày thực hiện:** 2026-12-24
- **Trọng tâm:** Leo thang đặc quyền (ngang/dọc/gián tiếp), thiếu hoặc sai lệch ràng buộc phân quyền (BOLA/IDOR, Broken Access Control, rò rỉ dữ liệu ngoài quyền, phân quyền chỉ ở Frontend).

> **Lưu ý về cách đánh giá:** Các phát hiện dưới đây chỉ mô tả nguyên nhân gốc, vị trí mã nguồn, tác động lý thuyết và hướng khắc phục phòng thủ; không chứa mã khai thác. Những cơ chế đang hoạt động tốt (bao gồm hai ví dụ người dùng nêu: xóa tài liệu của người khác và tự nâng quyền admin trực tiếp) được đối chiếu và xác nhận rõ ở Phần 4.

---

## 1. Tóm tắt tổng quan

| Mức độ | Số lượng | Các phát hiện chính |
| :--- | :---: | :--- |
| **Cao (High)** | 2 | (H1) Chiếm phiên qua OAuth2 do thiếu xác thực `state`/`Origin` và CSRF nonce; (H2) Lộ `phone`/`email` của người không phải bạn bè qua API bạn bè/follower/following |
| **Trung bình (Medium)** | 10 | (M1) Tài khoản `BANNED` vẫn giữ toàn bộ quyền; (M2) `CLASS_ADMIN` được bổ nhiệm có quyền ngang `owner` + giữ sót quyền khi hạ cấp; (M3) Lộ thông tin & mã mời lớp `PRIVATE` qua gợi ý lớp; (M4) Vượt giới hạn `isSelf` của `interests/topics` và lộ thống kê dữ liệu riêng tư qua `/users/{userId}/profile`; (M5) Thành viên lớp xem toàn bộ đơn nghỉ phép, minh chứng quỹ, minh chứng hoạt động của người khác; (M6) `GROUP_LEADER` có thể xóa `GROUP_LEADER` khác; (M7) SpEL hỏng `manageAbsenceRequest` & trùng lặp controller; (M8) Đổi/đặt lại mật khẩu không thu hồi token, thiếu cooldown OTP và `email` không unique; (M9) Thiếu kiểm tra URL scheme cho `proof_url`/`avatar_url`; (M10) `ValidFileValidator` thiếu kiểm tra extension, phục vụ `inline` & thiếu chuẩn hóa `storagePath` |
| **Thấp / Phòng thủ theo chiều sâu (Low / Defense-in-Depth)** | 5 | (L1) Chèn path/query giới hạn & proxy công khai tại `BankController`; (L2) Thêm thành viên cưỡng bức không cần đồng ý (`MANAGE_MEMBER`); (L3) Presigned URL 15 phút & chuyển tiếp tài liệu riêng tư qua Office/Google Viewer; (L4) Lưu JWT trong `localStorage` & thiếu rate limiting/CSP; (L5) Các phương thức Service/Repository `public` thiếu kiểm tra quyền nội bộ |

### Đánh giá nhanh 2 ví dụ người dùng đặt ra
1. **Xóa/chỉnh sửa tài liệu do người khác tạo:** **ĐÃ ĐƯỢC CHẶN** ở tất cả endpoint hiện hành (`DELETE /api/documents/{documentId}`, `PATCH /api/documents/{documentId}`, `DELETE /api/classes/{classId}/directories/{directoryId}/documents`, `PATCH /api/documents/{documentId}/metadata`, `PATCH /api/document-tags/{documentId}/tags`, và `DELETE /api/classes/{classId}/directories/{directoryId}`).
2. **Tự nâng quyền admin trực tiếp:** **ĐÃ ĐƯỢC CHẶN** ở tất cả API phân quyền lớp (`PUT /api/classes/{classId}/authorities/members/{userId}`, `POST /api/classes/{classId}/members`, `POST /api/classes/join`, `PATCH .../groups/{groupId}/members/{userId}/role`) và quản lý danh mục toàn cục (`TopicAccess`). **Tuy nhiên**, vẫn có con đường **leo thang đặc quyền gián tiếp** nghiêm trọng thông qua lỗ hổng OAuth2 **(H1)** nếu nạn nhân là `CLASS_ADMIN` hoặc người dùng nằm trong `APP_CATALOG_MANAGER_IDS`, cũng như thiếu ranh giới giữa `owner` và `CLASS_ADMIN` được bổ nhiệm **(M2)**.

---

## 2. Chi tiết các lỗ hổng bảo mật

### Mức độ Cao (High)

#### [H1] Chiếm quyền tài khoản qua OAuth2 (Leo thang đặc quyền gián tiếp lên Admin)
- **Vị trí:**
  - `backend/src/main/java/com/mezon/classmanagement/backend/domain/auth/oauth2/controller/OAuthController.java` (L47–L139)
  - `backend/src/main/java/com/mezon/classmanagement/backend/domain/auth/oauth2/strategy/impl/GoogleOAuthStrategy.java` (L29–L37)
  - `backend/src/main/java/com/mezon/classmanagement/backend/domain/auth/oauth2/strategy/impl/MezonOAuthStrategy.java` (L29–L37)
  - `backend/src/main/java/com/mezon/classmanagement/backend/domain/auth/oauth2/service/OAuthAuthorizationService.java` (L29–L77)
  - `backend/src/main/java/com/mezon/classmanagement/backend/config/CorsConfig.java` (L33–L35 — có hàm `allows(String origin)` nhưng **không được gọi ở bất kỳ nơi nào**)
- **Nguyên nhân gốc:**
  1. `POST /api/auth/{provider}/signin` lấy trực tiếp header `Origin` và truyền thẳng làm `state` sang Google/Mezon mà không kiểm tra với danh sách `app.allowed-origins`.
  2. `GET /api/auth/{provider}/callback` nhận tham số `state` từ request, **không xác thực `state` thuộc danh sách origin hợp lệ**, sau đó lưu `origin = state` vào bảng `oauth_authorizations` gắn với `accessToken` và `refreshToken` của người dùng vừa xác thực, rồi `sendRedirect` tới `state + "/oauth2-signin-redirect?authorization-code=..."`.
  3. `POST /api/auth/{provider}/exchange` cũng không kiểm tra header `Origin` có nằm trong allowlist hay không mà chỉ tra cứu cặp `(origin, code)` khớp nhau.
  4. Không có `state` nonce ngẫu nhiên gắn với phiên trình duyệt để chống Login CSRF.
  5. Khi xảy ra ngoại lệ trong `callback`, `exception.getMessage()` được nối thô (không URL-encode) vào query string của URL chuyển hướng.
- **Tác động:**
  - **Open Redirect & rò rỉ `authorization-code`:** Trong kịch bản giả thuyết, nếu người dùng hoàn tất luồng OAuth với `state` trỏ tới miền không tin cậy, mã `oauth_authorization_code` sẽ bị chuyển hướng về miền đó. Vì `exchange` chỉ đối chiếu `(origin, code)` và header `Origin` có thể tự thiết lập trong request server-to-server, bên nhận mã có thể đổi lấy cặp `accessToken` + `refreshToken` của nạn nhân.
  - **Leo thang đặc quyền gián tiếp:** Nếu nạn nhân là `CLASS_ADMIN`/chủ lớp hoặc quản trị danh mục hệ thống (`APP_CATALOG_MANAGER_IDS`), bên chiếm phiên nhận toàn bộ đặc quyền tương ứng.
  - **Login CSRF:** Không có nonce nên có thể gắn nhầm phiên đăng nhập vào trình duyệt của nạn nhân.
- **Khuyến nghị khắc phục:**
  - Kiểm tra chặt `origin` và `state` bằng `corsConfig.allows(...)` tại cả `signin`, `callback` và `exchange` (từ chối ngay nếu không khớp).
  - Không dùng URL origin làm duy nhất giá trị `state`: sinh `state` ngẫu nhiên mật mã (`SecureRandom` 256-bit), lưu server-side/cookie `HttpOnly; SameSite=Lax; Secure` có TTL ngắn và ánh xạ `state -> allowedOrigin` đã xác thực.
  - Đổi mã `authorization-code` bằng cơ chế PKCE hoặc ràng buộc phiên trình duyệt; chỉ trả mã về URL redirect đã cố định trong allowlist.
  - URL-encode thông báo lỗi bằng `URLEncoder.encode` và không trả nguyên văn `exception.getMessage()` ra ngoài.

---

#### [H2] Lộ thông tin cá nhân (`phone`, `email`) của người không phải bạn bè qua API bạn bè / follower / following
- **Vị trí:**
  - `GET /api/friends/users/{userId}`: `FriendController.java` (L53–L63), `FriendService.java` (L53–L81), `FriendMapper.java` (L35–L56), `FriendRepository.java` (L35–L62, L87–L129)
  - `GET /api/followers` & `GET /api/followers/users/{userId}`: `FollowerController.java` (L41–L60), `FollowerService.java` (L65–L83), `FollowerMapper.java` (L21–L42), `FollowerRepository.java` (L23–L47)
  - `GET /api/followings` & `GET /api/followings/users/{userId}`: `FollowingController.java` (L53–L72), `FollowingService.java` (L134–L153), `FollowingMapper.java` (L21–L42), `FollowingRepository.java` (L24–L49)
- **Nguyên nhân gốc:**
  - Chính sách bảo mật dữ liệu của hệ thống quy định chỉ chủ tài khoản hoặc bạn bè (`FriendshipStatus.FRIEND`) mới được xem `phone` và `email` — điều này được thực thi rõ tại `UserProfileFacadeService.java` (L63–L66, L125–L128) và `FriendSuggestionService.java` (L318–L325).
  - Tuy nhiên, cả ba service `FriendService.getFriendList`, `FollowerService.getFollowerList` và `FollowingService.getFollowingList` đều lấy các trường `phone`, `email` từ projection rồi ánh xạ thẳng ra DTO trả về mà **không lọc ẩn theo quan hệ bạn bè với `clientUserId`**.
  - Ngoài ra, các endpoint `/users/{userId}` cho phép bất kỳ người dùng đã đăng nhập nào duyệt toàn bộ danh sách bạn bè/người theo dõi/đang theo dõi của bất kỳ tài khoản nào khác.
- **Tác động:**
  - Bất kỳ người dùng đã xác thực nào cũng có thể thu thập `phone`, `email` (kèm `username`, `provider`, `school`, `major`) của người lạ hoàn toàn không phải bạn bè, vô hiệu hóa hoàn toàn cơ chế ẩn PII ở API hồ sơ và tìm kiếm người dùng.
- **Khuyến nghị khắc phục:**
  - Tách riêng hàm chuẩn hóa/che dữ liệu (ví dụ `redactContactIfNotFriend(clientUserId, targetDto, status)`) và áp dụng thống nhất tại `FriendService`, `FollowerService`, `FollowingService` giống `UserProfileFacadeService`.
  - Tốt hơn nữa, bỏ cột `phone`, `email` khỏi JPQL projection khi không cần thiết hoặc chỉ nạp có điều kiện cho các bản ghi có `status == FRIEND` / `SELF`.
  - Cân nhắc lại chính sách hiển thị danh sách `/users/{userId}` (ví dụ chỉ cho phép chính chủ hoặc bạn bè xem danh sách quan hệ nếu hệ thống hướng tới riêng tư).

---

### Mức độ Trung bình (Medium)

#### [M1] Tài khoản bị khóa (`BANNED`) vẫn đăng nhập, làm mới token và giữ nguyên đặc quyền
- **Vị trí:**
  - `backend/src/main/java/com/mezon/classmanagement/backend/domain/auth/entity/User.java` (L99–L107, L146–L163)
  - `backend/src/main/java/com/mezon/classmanagement/backend/domain/auth/service/AuthService.java` (L72–L130, L185–L207)
  - `backend/src/main/java/com/mezon/classmanagement/backend/common/security/validator/AccessTokenValidator.java` (L23–L32)
  - `backend/src/main/java/com/mezon/classmanagement/backend/common/security/validator/RefreshTokenValidator.java` (L21–L28)
  - `backend/src/main/java/com/mezon/classmanagement/backend/domain/classuser/service/ClassUserService.java` (L69–L94)
- **Nguyên nhân gốc:**
  - Thực thể `User` có trạng thái `Status.BANNED`, nhưng `isEnabled()` và `isAccountNonLocked()` vẫn gọi phương thức mặc định của `UserDetails` (luôn trả `true`).
  - `signInOAuth`, `refresh`, `AccessTokenValidator` và `RefreshTokenValidator` đều không kiểm tra trạng thái `BANNED`.
  - `FollowingService.follow` có chặn follow người dùng `BANNED`, nhưng `AuthService` và `ClassUserService.createClassUser` thì không.
- **Tác động:**
  - Tài khoản đã bị khóa vẫn đăng nhập được (cả internal lẫn OAuth2), tiếp tục làm mới token và duy trì toàn bộ quyền `CLASS_ADMIN` / quyền quản lý tài liệu, thành viên, thư mục trong các lớp đã tham gia.
- **Khuyến nghị khắc phục:**
  - Ghi đè `isEnabled()` và `isAccountNonLocked()` trên `User` trả về `this.status != Status.BANNED`.
  - Bổ sung kiểm tra `status != BANNED` trong `signInOAuth`, `refresh` và khi cấp/xác thực token (có thể kết hợp cache ngắn hạn theo `userId` hoặc bảng revocation khi khóa tài khoản để vô hiệu hóa tức thì các access token đang sống).

---

#### [M2] Ranh giới quyền giữa chủ lớp (`owner`) và `CLASS_ADMIN` được bổ nhiệm không tách biệt & sót quyền khi hạ cấp
- **Vị trí:**
  - `ClassController.java` (L59–L85 — `PATCH /api/classes/{classId}`, `DELETE /api/classes/{classId}`)
  - `PaymentAccountController.java` (L33–L52 — `PUT /api/classes/{classId}/payment-account`)
  - `ClassRoleAndPermissionController.java` (L28–L39 — `PUT /api/classes/{classId}/authorities/members/{userId}`)
  - `ClassUserService.java` (L56–L61, L97–L111)
  - `ClassUserMapper.java` (L22–L23 — `NullValuePropertyMappingStrategy.IGNORE`)
- **Nguyên nhân gốc:**
  1. `ensureRemovable` bảo vệ `owner` không bị hạ cấp hoặc xóa khỏi lớp, nhưng các hành động mang tính quyết định cấp cao nhất lại chỉ kiểm tra `@ClassSecurity.adminOnly(#classId)`:
     - Xóa toàn bộ lớp (`DELETE /api/classes/{classId}`).
     - Đổi quyền riêng tư của lớp từ `PRIVATE` sang `PUBLIC` (`PATCH /api/classes/{classId}`).
     - Ghi đè tài khoản ngân hàng nhận tiền quỹ của lớp (`PUT /api/classes/{classId}/payment-account`).
     - Bổ nhiệm thêm `CLASS_ADMIN` khác hoặc hạ cấp/xóa các `CLASS_ADMIN` đồng cấp.
  2. Trong `ClassUserService.updateClassUserRoleAndPermission`, mapper bỏ qua trường `null`. Nếu admin hạ cấp một người từ `CLASS_ADMIN` xuống `CLASS_MEMBER` (hoặc cập nhật `role`) mà payload không gửi kèm `permissions: []`, người đó vẫn âm thầm giữ nguyên danh sách `permissions` cũ (nếu có).
- **Tác động:**
  - Một quản trị viên phụ (`CLASS_ADMIN` không phải `owner`) có thể phá hủy lớp của chủ lớp, công khai toàn bộ tài liệu riêng tư của lớp, chuyển hướng tài khoản nhận quỹ lớp, hoặc loại bỏ toàn bộ đồng quản trị viên khác.
  - Rò rỉ quyền tồn dư (privilege retention) khi hạ cấp vai trò mà bỏ trống mảng `permissions`.
- **Khuyến nghị khắc phục:**
  - Bổ sung `@ClassSecurity.ownerOnly(#classId)` cho các thao tác tối cao: xóa lớp, đổi `privacy`, cập nhật tài khoản nhận quỹ (hoặc ghi log/yêu cầu xác nhận từ `owner`), và quản lý vai trò của các `CLASS_ADMIN` khác.
  - Khi hạ cấp vai trò trong `updateClassUserRoleAndPermission` mà không truyền `permissions`, chủ động xóa sạch (`List.of()`) thay vì giữ lại quyền cũ; khi nâng lên `CLASS_ADMIN` cũng chuẩn hóa `permissions` nhất quán.

---

#### [M3] Lộ thông tin và mã mời (`code`) của lớp `PRIVATE` qua API gợi ý lớp học
- **Vị trí:**
  - `ClassSuggestionController.java` (L29–L39 — `GET /api/classes/suggestions`)
  - `ClassSuggestionRepository.java` (L88–L89)
  - `ClassSuggestionService.java` (L142–L162)
- **Nguyên nhân gốc:**
  - Truy vấn gợi ý dùng điều kiện: `WHERE ... AND (c.privacy = 'PUBLIC' OR COALESCE(fcs.friend_count, 0) > 0)`.
  - DTO trả về bao gồm cả `id`, `name`, `description`, **`code`** (mã lớp), `owner`, `memberCount`, `documentCount` cho lớp `PRIVATE` nếu người gọi có ít nhất một người bạn trong lớp đó.
- **Tác động:**
  - Người dùng không thuộc lớp `PRIVATE` có thể dò ra sự tồn tại, tên, mô tả, chủ lớp, số lượng thành viên/tài liệu và mã mời `code` của lớp riêng tư. (Lưu ý: biết `code` vẫn chưa thể tự động tham gia lớp `PRIVATE` vì `ClassService.joinClass` sẽ tạo yêu cầu `PENDING` chờ duyệt, nhưng làm lộ thông tin riêng tư và mở rộng bề mặt gửi spam yêu cầu gia nhập.)
- **Khuyến nghị khắc phục:**
  - Chỉ gợi ý lớp `PUBLIC` (`WHERE c.privacy = 'PUBLIC'`), hoặc nếu sản phẩm chủ đích gợi ý lớp `PRIVATE` qua bạn bè thì không trả về `code`, `description` chi tiết và thống kê nội bộ (`memberCount`, `documentCount`), thay bằng cơ chế lời mời có kiểm soát từ thành viên/admin.

---

#### [M4] Vượt qua giới hạn chỉ chính chủ (`isSelf`) của API sở thích và lộ thống kê tài liệu/lớp riêng tư qua API hồ sơ người dùng
- **Vị trí:**
  - `InterestService.java` (L31–L42 — `GET /api/interests/users/{userId}` có `@PreAuthorize("@TokenSecurity.isSelf(#userId)")`)
  - `UserProfileFacadeService.java` (L56–L97 — `GET /api/users/{userId}/profile`)
  - `DocumentRepository.java` (L442–L448 — `countTotalDownloadsByCreator`)
  - `ClassUserRepository.java` (L121 — `countByUser_Id`)
- **Nguyên nhân gốc:**
  - `InterestController` / `InterestService` cố tình chặn người khác xem danh sách sở thích của một tài khoản (`isSelf`). Tuy nhiên, `UserProfileFacadeService.getUserProfile` lại gọi `resolveUserTopics(targetUserId)` và trả thẳng danh sách `topics` cho bất kỳ người dùng đã đăng nhập nào.
  - Đồng thời, `downloadCount` và `classCount` trong thống kê hồ sơ đếm trên toàn bộ tài liệu (gồm cả tài liệu lớp `PRIVATE`) và toàn bộ lớp đã tham gia (gồm cả lớp `PRIVATE`) thay vì chỉ tính phần dữ liệu mà `clientUserId` có quyền nhìn thấy (so với `documentCount` đã lọc theo `visibleDocs`).
- **Tác động:**
  - Vô hiệu hóa chính sách phân quyền của chức năng `interests` và rò rỉ gián tiếp số liệu hoạt động riêng tư (số lớp riêng tư, lượt tải tài liệu riêng tư) của người dùng khác.
- **Khuyến nghị khắc phục:**
  - Chỉ trả về `topics` khi `clientUserId.equals(targetUserId)` (hoặc định nghĩa rõ nếu `topics` là công khai thì đồng bộ chính sách ở cả hai API).
  - Đổi `countTotalDownloadsByCreator` và `countByUser_Id` sang chỉ đếm các tài liệu/lớp mà `clientUserId` có quyền xem (hoặc ẩn số liệu tổng với người xem khác).

---

#### [M5] Mọi thành viên lớp đều xem được toàn bộ đơn xin nghỉ phép, minh chứng nộp quỹ và minh chứng hoạt động của thành viên khác (kèm lọc chỉ ở Frontend)
- **Vị trí:**
  - **Đơn xin nghỉ phép (`deprecated/absencerequest`):**
    - `AbsenceRequestController.java` (L105–L113), `AbsenceRequestController_Refactor.java` (L105–L115), `AbsenceRequestService.java` (L133–L137) — đều dùng `@ClassSecurity.everyoneInClass(#classId)` cho `GET` danh sách toàn lớp.
    - Trực tiếp mâu thuẫn với `AbsenceRequestService.getListByClassAndCreator` (L141) vốn ràng buộc `@TokenSecurity.isSelf(#creatorUserId) or @ClassSecurity.adminOnly(#classId)`.
    - Phía Frontend `LeavePage.tsx` cũng không lọc theo chủ đơn.
  - **Minh chứng nộp quỹ (`deprecated/fund/fundpayment`):**
    - `FundPaymentController.java` (L118–L131), `FundPaymentService.java` (L153–L158) — dùng `everyoneInClass`, trả về toàn bộ `proof_url` và trạng thái nộp tiền của mọi thành viên.
    - Phía Frontend `FundPaymentList.tsx` (L91–L94) cố gắng ẩn bằng cách lọc phía client (`if (isAdminOrOwner) return sorted; return sorted.filter(p => String(p.creator_user_id) === String(user?.id));`).
  - **Minh chứng đăng ký hoạt động (`deprecated/activity/activityregistration`):**
    - `ActivityRegistrationController.java` (L54–L67), `ActivityRegistrationService.java` (L201–L205) — dùng `everyoneInClass`, trả về toàn bộ `proof_url` và trạng thái của mọi thành viên.
    - Phía Frontend `ActivityCard.tsx` (L69–L73) cũng lọc phía client để chỉ hiển thị đăng ký của bản thân.
- **Tác động:**
  - Lộ thông tin cá nhân/nhạy cảm của bạn học (lý do xin nghỉ phép như bệnh lý/chuyện gia đình, ảnh/link minh chứng chuyển khoản ngân hàng, ảnh minh chứng hoạt động).
  - Việc lọc chỉ ở Frontend (`FundPaymentList.tsx`, `ActivityCard.tsx`) không bảo vệ dữ liệu khi gọi trực tiếp API.
- **Khuyến nghị khắc phục:**
  - Thực thi lọc quyền tại Backend: nếu người gọi là `CLASS_ADMIN` thì trả toàn bộ danh sách lớp; nếu là `CLASS_MEMBER` thông thường thì truy vấn DB chỉ trả về các bản ghi có `creator.id = clientUserId` (trừ khi sản phẩm thực sự cần công khai danh sách đã duyệt, khi đó cũng phải lược bỏ `reason` và `proof_url` của người khác).
  - Đồng thời cân nhắc gỡ bỏ các controller `@Deprecated` nếu không còn sử dụng.

---

#### [M6] Thiếu kiểm tra phân cấp quyền trong nhóm: `GROUP_LEADER` có thể xóa `GROUP_LEADER` khác
- **Vị trí:**
  - `GroupUserController.java` (L66–L79 — `DELETE /api/classes/{classId}/groups/{groupId}/members/{userId}`)
  - `GroupUserService.java` (L80–L91)
  - `ClassResourceAccess.java` (L47–L54)
- **Nguyên nhân gốc:**
  - `deleteGroupUser` chỉ kiểm tra `@ClassResourceAccess.manageGroup(#classId, #groupId)` (chấp nhận cả `CLASS_ADMIN` lẫn bất kỳ `GROUP_LEADER` nào của nhóm).
  - Không có bước kiểm tra vai trò của mục tiêu bị xóa (trái ngược với `ClassUserService.canRemoveMember` vốn chặn thành viên có `MANAGE_MEMBER` xóa `CLASS_ADMIN`).
- **Tác động:**
  - Một `GROUP_LEADER` có thể xóa `GROUP_LEADER` đồng cấp khác (hoặc tự xóa chính mình mà không có kiểm soát tối thiểu) ra khỏi nhóm.
- **Khuyến nghị khắc phục:**
  - Thêm hàm kiểm tra chuyên biệt (ví dụ `canRemoveGroupMember(classId, groupId, targetUserId)`): chỉ `CLASS_ADMIN` mới được xóa `GROUP_LEADER`, còn `GROUP_LEADER` chỉ được xóa `GROUP_MEMBER`.

---

#### [M7] Biểu thức `@PreAuthorize` trỏ tới phương thức không tồn tại & tồn tại song song nhiều controller trùng chức năng
- **Vị trí:**
  - `AbsenceRequestController_Refactor.java` (L54–L86 — `PATCH /api/classes/{classId}/absence-requests/{absenceRequestId}/approve` và `/reject`): tham chiếu `@ClassSecurity.manageAbsenceRequest(#classId)` — phương thức này **không tồn tại** trong `ClassSecurity.java`.
  - Song song hai controller đang hoạt động cho cùng nghiệp vụ:
    - `AbsenceRequestController` (`/api/absence-requests/...`) và `AbsenceRequestController_Refactor` (`/api/classes/{classId}/absence-requests/...`).
    - `ClassUserRequestController` (`/api/join-class-requests/...`) và `ClassUserRequestController_Refactor` (`/api/classes/{classId}/join-class-requests/...`).
  - Sai lệch khai báo giữa controller và service: `AbsenceRequestController.java` (L115) chỉ kiểm tra `everyoneInClass`, dựa vào `AbsenceRequestService.java` (L141) để chặn `isSelf || adminOnly`; `ClassUserController.java` (L106) chỉ kiểm tra `manageMember`, dựa vào `ClassUserService.java` (L146) để chạy `canRemoveMember`.
- **Tác động:**
  - Hai endpoint `/approve` và `/reject` mới trên `AbsenceRequestController_Refactor` bị lỗi SpEL runtime (500) khi gọi, trong khi endpoint cũ vẫn mở.
  - Duy trì song song nhiều controller cũ/mới và quy tắc lệch giữa controller/service dễ gây bỏ sót phân quyền khi refactor (ví dụ khi bỏ proxy hoặc thay đổi đường gọi).
- **Khuyến nghị khắc phục:**
  - Sửa biểu thức thành `@ClassSecurity.adminOnly(#classId)` hoặc triển khai rõ `manageAbsenceRequest(#classId)` nếu có quyền riêng.
  - Hợp nhất/loại bỏ các controller trùng lặp không còn dùng và giữ `@PreAuthorize` đồng bộ giữa controller và service.

---

#### [M8] Đổi/đặt lại mật khẩu không thu hồi phiên đang sống; thiếu cooldown gửi lại OTP và thiếu ràng buộc duy nhất cho `email`
- **Vị trí:**
  - `AuthService.java` (L212–L240 — `changePassword`, `forgotPassword`, `resetPassword`)
  - `PasswordResetTokenService.java` (L28–L78)
  - `backend/src/main/resources/application.properties` (L110 — `forgot-password.resend-cooldown-seconds=60` không được dùng trong mã)
  - `User.java` (L96), `SignUpRequestDto.java` (L46–L47), `UserService.java` (L49–L57), `database.txt` (L28)
- **Nguyên nhân gốc:**
  1. `changePassword` và `resetPassword` không thu hồi các `refresh_tokens` và access token đã cấp trước đó. Bảng `refresh_tokens` cũng không có cột `user_id` (`database.txt` L542–L548) nên không thể thu hồi hàng loạt theo người dùng.
  2. `PasswordResetTokenService.createOtp` không kiểm tra thời gian chờ gửi lại (cooldown 60s), đồng thời mỗi lần tạo OTP mới lại vô hiệu hóa OTP cũ và đặt `attempts = 0` trên bản ghi mới. Không có giới hạn số lần gửi/đoán trên từng tài khoản hoặc IP.
  3. Cột `users.email` không có ràng buộc `UNIQUE` và `SignUpRequestDto.email` không có validation `@Email` cũng như kiểm tra trùng lặp khi đăng ký.
- **Tác động:**
  - Nếu tài khoản bị lộ token/mật khẩu, việc đổi hoặc đặt lại mật khẩu không chấm dứt quyền truy cập của phiên cũ (refresh token còn hạn tới 7 ngày).
  - Cho phép gửi dồn dập email OTP và né giới hạn `MAX_ATTEMPTS = 5` bằng cách liên tục tạo OTP mới.
  - Đăng ký trùng email với người dùng khác làm `UserRepository.findByEmail` (kiểu trả về `Optional`) phát sinh lỗi nhiều bản ghi (`IncorrectResultSizeDataAccessException`), gây từ chối dịch vụ chức năng quên mật khẩu của nạn nhân.
- **Khuyến nghị khắc phục:**
  - Thêm cột `user_id` vào `refresh_tokens` (và/hoặc `token_version` / `password_changed_at` trên `users`), kiểm tra khi xác thực access/refresh token và thu hồi toàn bộ phiên cũ khi đổi/đặt lại mật khẩu hoặc khóa tài khoản.
  - Áp dụng cooldown gửi lại OTP và rate limiting theo email/IP.
  - Thêm `@Email`, chuẩn hóa lowercase và ràng buộc `UNIQUE` (có điều kiện `WHERE email IS NOT NULL`) cho `users.email` kèm xác minh sở hữu email.

---

#### [M9] Thiếu kiểm tra URL scheme cho `proof_url` và `avatar_url`
- **Vị trí:**
  - Backend DTO: `UpdateActivityRegistrationRequestDto.java`, `CreateFundPaymentRequestDto.java`, `CreateAbsenceRequestRequestDto.java`, `UpdateUserRequestDto.java`, `CreateAndUpdateClassRequestDto.java`.
  - Frontend hiển thị: `ActivityCard.tsx` (L133, L182), `RegistrationPanel.tsx` (L175), `FundPaymentList.tsx` (L192), `LeavePage.tsx` (L100) — truyền trực tiếp vào `<a href={...} target="_blank" rel="noopener noreferrer">`.
- **Nguyên nhân gốc:**
  - Backend không kiểm tra giao thức URL (scheme allowlist `http://`, `https://`), chỉ nhận chuỗi tùy ý.
  - Frontend không lọc scheme trước khi gắn vào thuộc tính `href`. (Lưu ý: phần markdown trong `ChatMessageItem.tsx` đã dùng `react-markdown` v10.1.0 nên mặc định có lọc URL nguy hiểm, không nằm trong lỗi này.)
- **Tác động:**
  - Người dùng có thể lưu trữ các URI không an toàn (như `javascript:` hoặc `data:`) vào bản ghi hiển thị cho quản trị viên lớp duyệt. Tùy trình duyệt và cách người dùng mở liên kết, điều này có thể dẫn tới điều hướng độc hại hoặc rủi ro XSS phía client.
- **Khuyến nghị khắc phục:**
  - Kiểm tra URL ở cả Backend (cho phép chỉ `https://` hoặc `http://`, dùng `java.net.URI` và kiểm tra scheme + host) lẫn Frontend (hàm `safeExternalUrl(url)` trước khi gán `href`).

---

#### [M10] `ValidFileValidator` thiếu kiểm tra phần mở rộng tệp (extension), phục vụ nội tuyến (`inline`) và thiếu chuẩn hóa `storagePath`
- **Vị trí:**
  - `ValidFileValidator.java` (L23–L40) — chỉ kiểm tra MIME bằng Tika, không kiểm tra extension (khác với `FileValidator.java` không được dùng tới).
  - `FileUtils.java` (L170–L186) — `getExtension` trả về **toàn bộ tên tệp** nếu tên tệp không có dấu `.`, và không loại bỏ ký tự `/`, `\`, `..`.
  - `DocumentStorageHelper.java` (L14–L26) & `S3Service.java` (L164–L186) — ghép `fileExtension` thẳng vào khóa đối tượng S3 mà không chuẩn hóa/kiểm tra.
  - `DocumentController.java` (L300–L335 — `GET /api/documents/{documentId}/file`) — trả `Content-Disposition: inline` với `Content-Type` suy ra từ `fileExtension` trong DB (`FileUtils.detectMimeType(ext)`).
- **Nguyên nhân gốc:**
  - Chỉ xác minh MIME từ nội dung có thể bị lệch so với `fileExtension` lấy từ tên tệp người dùng đặt (ví dụ tệp polyglot mang header PDF/text hợp lệ nhưng đuôi khác).
  - Ngoài ra, `database.txt` (L148–L159) có ràng buộc `CHECK` giới hạn `file_extension IN ('doc', 'docx', 'ppt', 'pptx', 'pdf', 'png', 'jpg', 'jpeg')` (lưu ý: **`txt` không có trong CHECK này** dù `FileTypeUtils` cho phép `txt`). Nếu constraint này luôn bật trên production thì các đuôi ngoài danh sách như `.html`/`.svg` sẽ bị DB từ chối; nếu thiếu constraint hoặc khác schema thì các tệp đó có thể được lưu và phục vụ `inline` đúng MIME nguy hiểm (`text/html`, `image/svg+xml`).
- **Tác động:**
  - Nguy cơ XSS lưu trữ khi mở trực tiếp URL `/api/documents/{documentId}/file` (nếu schema production không chặn đuôi nguy hiểm) và rủi ro tạo đường dẫn khóa S3 bất thường khi tên tệp chứa ký tự phân tách đường dẫn hoặc không có dấu chấm.
- **Khuyến nghị khắc phục:**
  - Trong `ValidFileValidator`, bắt buộc xác minh đồng thời **cả** phần mở rộng tệp (allowlist chặt) lẫn MIME phát hiện từ nội dung, đồng thời đảm bảo extension khớp đúng MIME cho phép.
  - Sửa `FileUtils.getExtension` trả `""` khi `dotIndex <= 0` và loại bỏ/từ chối mọi tên tệp chứa `/`, `\`, `..` hoặc ký tự điều khiển.
  - Với `DocumentController.readFile`, chỉ cho phép `Content-Disposition: inline` đối với định dạng an toàn (`application/pdf`, ảnh raster không gồm `svg`); các định dạng khác ép `attachment` và gắn `X-Content-Type-Options: nosniff`. Đồng bộ lại danh sách `txt` giữa `FileTypeUtils` và DB constraint.

---

### Mức độ Thấp / Phòng thủ theo chiều sâu (Low / Defense-in-Depth)

#### [L1] Chèn path/query giới hạn trên `img.vietqr.io` & proxy ảnh công khai không xác thực tại `BankController` (`@Deprecated`)
- **Vị trí:** `BankController.java` (L28–L116 — thuộc `/api/public/banks/**` đang `permitAll()`), `BankQrCodeUrlGenerator.java` (L64–L104), `PaymentAccountService.java` (L54–L62).
- **Chi tiết:** `bankCode` và `accountNumber` được nối trực tiếp vào URL `https://img.vietqr.io/image/{bankCode}-{accountNumber}-{suffix}.png` không qua `URLEncoder` hay regex allowlist. Endpoint `@Deprecated` `GET /api/public/banks/qrcode-image/{imageTypeName}` cho phép người dùng không đăng nhập yêu cầu server tải URL đó qua `RestTemplate` (hành vi proxy giới hạn trong host `img.vietqr.io`, nguy cơ chèn đường dẫn/query và lạm dụng băng thông). Hai endpoint `qrcode-url` và `qrcode-image2` dùng `@GetMapping` kèm `@RequestBody` (không chuẩn REST).
- **Khuyến nghị:** Xóa các endpoint `@Deprecated` không còn dùng; kiểm tra regex chặt cho `bankCode` (chỉ chữ/số) và `accountNumber` (chỉ chữ số) ở cả `BankQrCodeUrlGenerator` và `PaymentAccountService`.

#### [L2] Thành viên có quyền `MANAGE_MEMBER` có thể thêm cưỡng bức bất kỳ người dùng nào vào lớp
- **Vị trí:** `ClassUserController.java` (L59–L71), `ClassUserService.java` (L69–L94).
- **Chi tiết:** `POST /api/classes/{classId}/members` cho phép người có quyền `MANAGE_MEMBER` trực tiếp đưa bất kỳ `user_id` nào (kể cả người không đồng ý hoặc tài khoản `BANNED`) vào lớp riêng tư mà không qua luồng lời mời/chấp thuận.
- **Khuyến nghị:** Chuyển sang mô hình lời mời (`INVITED` -> người dùng tự chấp nhận), đồng thời kiểm tra tồn tại và trạng thái `status != BANNED` của tài khoản được mời.

#### [L3] Presigned URL S3 tồn tại 15 phút không thể thu hồi & chuyển tiếp tài liệu riêng tư qua dịch vụ bên thứ ba
- **Vị trí:** `DocumentController.java` (L343–L356), `DocumentService.java` (L125–L148), `frontend/src/features/document/utils/documentPreviewUtils.ts` (L74–L94), `OfficeViewerPane.tsx` (L135–L141).
- **Chi tiết:** Người bị thu hồi quyền thành viên vẫn tải được tệp S3 trong tối đa 15 phút nếu đã giữ presigned URL. Khi xem trước tài liệu Office, Frontend gửi presigned URL tới `view.officeapps.live.com` hoặc `docs.google.com`, tức bên thứ ba nhận URL có khả năng truy cập trực tiếp tệp thuộc lớp `PRIVATE`.
- **Khuyến nghị:** Giảm TTL presigned URL (ví dụ 1–5 phút) cho thao tác tải/xem thông thường và nêu rõ cảnh báo (hoặc vô hiệu hóa xem trước ngoài/chuyển đổi nội bộ) đối với tài liệu lớp `PRIVATE`.

#### [L4] Lưu trữ Access/Refresh Token trong `localStorage`, thiếu CSP và thiếu Rate Limiting
- **Vị trí:** `frontend/src/shared/storages/index.ts` (L1–L20), `frontend/src/services/api-client/interceptors/request.ts` (L5–L13), `response.ts` (L76–L100), `SecurityConfig.java`, `PublicUniversityController.java`, `ClassController.java` (`joinClass`).
- **Chi tiết:** Lưu cả Access Token lẫn Refresh Token trong `localStorage` khiến nếu xuất hiện bất kỳ XSS nào trên Frontend thì toàn bộ phiên (kể cả quyền làm mới 7 ngày) sẽ bị đọc. `SecurityConfig.java` chưa cấu hình `Content-Security-Policy`. Ngoài ra, các endpoint `/api/auth/signin`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/classes/join` và proxy `/api/public/universities` (có đính kèm `dlpl.api-key`) chưa có rate limiting.
- **Khuyến nghị:** Cân nhắc lưu Refresh Token trong cookie `HttpOnly; Secure; SameSite=Lax/Strict`, bổ sung CSP nghiêm ngặt ở Frontend/reverse proxy và cấu hình rate limiting (theo IP + user/email).

#### [L5] Các hàm `public` ở tầng Service/Repository thiếu ràng buộc quyền nội bộ (rủi ro tiềm ẩn khi mở rộng)
Các phương thức dưới đây hiện **không lộ trực tiếp** qua endpoint thiếu quyền, nhưng nếu về sau được gọi từ Controller/Tool mới mà quên kiểm tra trước thì sẽ phát sinh lỗ hổng phân quyền:
- `SearchService.searchClass(...)` (L286–L303) và `searchDocument(...)` (L312–L329): không kiểm tra quyền truy cập lớp/tài liệu.
- `DocumentChunkRepository.searchInAllSystemDocument(...)` (L67–L70), `searchInAllClassDocument(...)` (L95–L99), `searchInOneDocument(...)` (L118–L122): không lọc quyền `PUBLIC`/thành viên lớp.
- `RecommendationService.getCandidate(...)` (L63–L70) và `getCandidateSource1(...)` (L91–L127): không có `@PreAuthorize("@TokenSecurity.isSelf(#userId)")` (khác với `getCandidateSource2`).
- `DocumentRepository.findAllEmbeddings()` (L133): không lọc visibility.
- `SeatService.getClassSeats2(Long classId)` (L380–L443, `@Deprecated`): không có `@PreAuthorize`.
- `DocumentService.findByIdOrThrow(clientUserId, id)` (L454–L465) & `findStorageByIdOrThrow` (L383–L390): chỉ an toàn vì các controller gọi trước `canViewDocument`.
- `DocumentMetadataService` (`getMetadata`, `patchMetadata`) và `TagService` (`create`, `delete`, `getTagsOfDocument`, `replaceTags`): chỉ bảo vệ ở Controller, chưa có `@PreAuthorize` ở Service.
- `RagController.clearClassHistory` (L161) và `clearDocumentHistory` (L190): an toàn vì `RagChatService.clearHistory` chỉ xóa bản ghi thuộc `creator.id = userId`, tuy nhiên thiếu kiểm tra nhất quán `canViewClass` / `canViewDocumentInClass` như các endpoint GET/POST cùng nhóm.
- `FriendService.getSummary(Long targetUserId)` (L118–L130), `FollowerService.countFollower` (L85–L88), `FollowingService.countFollowing` (L155–L158): không có `@PreAuthorize` (chỉ trả số lượng tổng, không lộ PII).
- `DocumentBookmarkService` / `DocumentDownloadService` / `DocumentViewService`: các hàm `getRawList*` chỉ nên dùng nội bộ package (hiện đang được `UserVectorService` gọi).
- **Khuyến nghị:** Chuyển các phương thức nội bộ sang package-private/private hoặc gắn `@PreAuthorize` phòng thủ theo chiều sâu; dọn bỏ các phương thức không còn sử dụng.

---

## 3. Lưu ý bổ sung về cấu hình

- `ClassController` và `ClassUserRequestController` dùng annotation `@Public` (tức `@PreAuthorize("true")`) trên một số endpoint thực tế vẫn yêu cầu đăng nhập (ví dụ `POST /api/classes`, `POST /api/classes/join`, `GET /api/classes`, `cancel`, `getListByCreator`). Các endpoint này **vẫn được bảo vệ** bởi `.anyRequest().authenticated()` trong `SecurityConfig.java` và `authService.getAuthentication()` bên trong hàm, nhưng việc gắn tên `@Public` gây hiểu nhầm nghiêm trọng khi rà soát bảo mật và nên đổi sang `@PreAuthorize("@TokenSecurity.isValid()")` hoặc bỏ `@Public`.
- Kiểm tra `backend/.gitignore` và `.gitignore`: `.env` đã được bỏ qua; không thấy khóa cứng (hardcoded secret) trong mã Java được kiểm tra (`JwtConstant`, `GoogleEnv`, `MezonEnv`, `S3Env`, `DlplEnv` đều đọc từ biến môi trường).

---

## 4. Ma trận kiểm toán toàn bộ chức năng hệ thống (41 Controller)

| Nhóm chức năng / Controller | Trạng thái phân quyền | Ghi chú |
| :--- | :--- | :--- |
| `AuthController` (`/api/auth/**`) | Trung bình | Đăng ký/đăng nhập/đăng xuất/refresh/đổi mật khẩu hoạt động; bị ảnh hưởng bởi **M1**, **M8** |
| `OAuthController` (`/api/auth/{provider}/**`) | **Cao** | Thiếu xác thực `state`/`Origin` và CSRF nonce (**H1**) |
| `UserController` (`/api/users/**`) | Trung bình | `PATCH /{userId}` đã chặn tự sửa người khác (`isSelf`); `GET /{userId}/documents` đã lọc visibility; **nhưng** `GET /{userId}/profile` lộ `topics` & thống kê riêng tư (**M4**) |
| `ClassController` (`/api/classes/**`) | Trung bình | `create/join/leave/getJoined/getData` đúng; `update/delete` cho phép `CLASS_ADMIN` thao tác ngang `owner` (**M2**); gắn nhầm `@Public` |
| `ClassSuggestionController` (`/api/classes/suggestions`) | Trung bình | Lộ thông tin và mã mời `code` của lớp `PRIVATE` khi có bạn bè trong lớp (**M3**) |
| `ClassRoleAndPermissionController` (`/api/classes/{classId}/authorities`) | Trung bình | Chặn tự nâng quyền trực tiếp (`adminOnly`); thiếu tách biệt `owner` vs `CLASS_ADMIN` & sót quyền khi hạ cấp (**M2**) |
| `ClassUserController` (`/api/classes/{classId}/members`) | Thấp–TB | `me/access` an toàn; `deleteClassUser` được chặn ở Service bởi `canRemoveMember` (khác annotation Controller — **M7**); `createClassUser` cho phép ép thêm user/`BANNED` (**L2**, **M1**) |
| `ClassUserRequestController` & `_Refactor` | Thấp | Duyệt/từ chối/xem yêu cầu lớp cần `manageMember`; hủy/xem yêu cầu của mình kiểm tra `isSelf`; trùng lặp 2 controller (**M7**), gắn nhầm `@Public` |
| `DirectoryController` (`/api/classes/{classId}/directories`) | Đạt | Tạo: `manageDirectory`; sửa/xóa: `manageDirectoryItem` (tác giả hoặc `MANAGE_DIRECTORY`) + chặn xóa thư mục có tài liệu người khác nếu thiếu `MANAGE_DOCUMENT`; xem: `canViewClass` |
| `DocumentController` (`/api/documents/**`, `/api/classes/.../documents`) | Trung bình | Xem/tải/preview: `canViewDocument` / `canViewDirectory`; sửa/xóa đơn: `manageDocumentById`; xóa hàng loạt: kiểm tra từng ID ở `DocumentService.delete`; **tuy nhiên** có rủi ro extension/inline/path (**M10**) và presigned URL/Office Viewer (**L3**) |
| `DocumentMetadataController` (`/api/documents/{id}/metadata`) | Đạt (L5) | Xem: `canViewDocument`; sửa: `manageDocumentById` (Service chưa có `@PreAuthorize`) |
| `DocumentTagController` (`/api/document-tags/**`) | Đạt (L5) | Trích xuất: `isValid()`; xem: `canViewDocument`; sửa: `manageDocumentById` (Service chưa có `@PreAuthorize`) |
| `TagController` (`/api/tags/**`) | Đạt (L5) | Tạo/xóa: `@TopicAccess.canManage()` theo `APP_CATALOG_MANAGER_IDS` (Service chưa có `@PreAuthorize`) |
| `DocumentBookmarkController` | Đạt | Bảo vệ đầy đủ tại `DocumentBookmarkService` (`isSelf`, `canViewDocument`, query lọc `PUBLIC`) |
| `DocumentDownloadController` | Đạt | Bảo vệ đầy đủ tại `DocumentDownloadService` (`isSelf`, `canViewDocument`, query lọc `PUBLIC`) |
| `DocumentViewController` | Đạt | Bảo vệ đầy đủ tại `DocumentViewService` (`isSelf`, `canViewDocument`, query lọc `PUBLIC`) |
| `FriendController` (`/api/friends/**`) | **Cao** | `unfriend`, `status`, `batch`, `mutual` kiểm tra `isSelf`; **nhưng** `GET /users/{userId}` lộ `phone`/`email` người lạ (**H2**); `summary/users/{userId}` không kiểm tra quyền (chỉ trả số lượng) |
| `FollowerController` (`/api/followers/**`) | **Cao** | `removeFollower` kiểm tra `isSelf`; **nhưng** `GET` & `GET /users/{userId}` lộ `phone`/`email` người không phải bạn bè (**H2**) |
| `FollowingController` (`/api/followings/**`) | **Cao** | `follow`/`unfollow` kiểm tra `isSelf`; **nhưng** `GET` & `GET /users/{userId}` lộ `phone`/`email` người không phải bạn bè (**H2**) |
| `FriendSuggestionController` (`/api/friends/suggestions`) | Đạt | `isSelf`, kiểm tra `everyoneInClass` nếu có `classId`, đã che `phone`/`email` qua `sanitizePublicUser` |
| `InterestController` (`/api/interests/**`) | Đạt (bị vòng qua bởi M4) | `GET`/`PUT` đều ràng buộc `isSelf` tại Service (nhưng `topics` bị lộ qua `GET /api/users/{userId}/profile` — **M4**) |
| `TopicController` (`/api/topics/**`) | Đạt | Tạo/sửa/xóa đều bảo vệ tại `TopicService` bằng `@TopicAccess.canManage()` |
| `RagController` (`/api/rag/**`) | Đạt (L5) | Kiểm tra `canViewClass` / `canViewDocumentInClass` / `isSelf`; `clear*History` chỉ xóa dữ liệu của chính mình nhưng thiếu kiểm tra quyền xem lớp/tài liệu tương ứng |
| `RecommendationController` (`/api/recommendations/**`) | Đạt (L5) | `getCandidateSource2` và `recommendInClass` kiểm tra `isSelf` / `canViewClass` và lọc visibility trong SQL |
| `SearchController` (`/api/search/**`) | Đạt (L5) | `canSearch` + lọc `PUBLIC`/thành viên lớp trong cả 4 query `SearchRepository`; lịch sử tìm kiếm ràng buộc `isSelf` và `user_id` trong DELETE |
| `BankController` (`/api/public/banks/**`) | Thấp | Proxy giới hạn `img.vietqr.io` không xác thực & thiếu encode `bankCode`/`accountNumber` (**L1**) |
| `PublicUniversityController` (`/api/public/universities`) | Thấp | Giới hạn `page`/`perPage`, nhưng thiếu rate limiting cho proxy dùng API key bên thứ ba (**L4**) |
| `WeekController` (`/api/public/weeks`) | Đạt | Chỉ trả dữ liệu lịch tuần công khai |
| `AbsenceRequestController` & `_Refactor` (`deprecated`) | Trung bình | Duyệt/từ chối/hủy kiểm tra quyền ở `AbsenceRequestController` + Service; **nhưng** `_Refactor` hỏng SpEL `manageAbsenceRequest` (**M7**), danh sách cả lớp mở cho `everyoneInClass` (**M5**), `proof_url` thiếu kiểm tra scheme (**M9**) |
| `ActivityController` (`deprecated`) | Đạt | Tạo/sửa/xóa: `adminOnly`; xem: `everyoneInClass` |
| `ActivityRegistrationController` (`deprecated`) | Trung bình | Duyệt/từ chối: `adminOnly`; nộp/gỡ minh chứng & hủy: khớp `creator.id`; **nhưng** danh sách mở cho `everyoneInClass` (lọc ở FE — **M5**) & `proof_url` thiếu kiểm tra scheme (**M9**) |
| `AttendanceController` (`deprecated`) | Đạt | `adminOnly`, kiểm tra `group` và `member` thuộc `classId` |
| `FundController` (`deprecated`) | Đạt | Tạo/xóa: `adminOnly`; xem: `everyoneInClass` |
| `FundPaymentController` (`deprecated`) | Trung bình | Duyệt/từ chối: `adminOnly`; hủy: khớp `creator.id`; **nhưng** danh sách mở cho `everyoneInClass` (lọc ở FE — **M5**) & `proof_url` thiếu kiểm tra scheme (**M9**) |
| `PaymentAccountController` (`deprecated`) | Trung bình | Chỉ `adminOnly` (thiếu ràng buộc `ownerOnly` — **M2**), lưu `qrCodeUrl` không encode `bankCode`/`number` (**L1**) |
| `GroupController` (`deprecated`) | Đạt | Tạo/xóa: `adminOnly`; sửa: `manageGroup` (admin hoặc leader của nhóm); xem: `everyoneInClass` |
| `GroupUserController` (`deprecated`) | Trung bình | Đổi vai trò: `adminOnly`; thêm thành viên: `manageGroup` + `member`; **nhưng** `GROUP_LEADER` xóa được `GROUP_LEADER` khác (**M6**) |
| `PointController` (`deprecated`) | Đạt | Tạo/xóa: `adminOnly` (+ kiểm tra `group` thuộc `classId`); xem: `everyoneInClass` |
| `SeatController` (`deprecated`) | Đạt (L5) | Tạo/cập nhật/xáo trộn: `adminOnly`; xem: `everyoneInClass` (hàm chết `getClassSeats2` thiếu annotation) |

---

## 5. Thứ tự ưu tiên khắc phục khuyến nghị

1. **Ngay lập tức (Ưu tiên 1):**
   - Sửa xác thực `state`, `Origin` và bổ sung CSRF nonce trong luồng OAuth2 (**H1**).
   - Che `phone`/`email` của người không phải bạn bè tại `FriendService`, `FollowerService`, `FollowingService` (**H2**).
   - Chặn tài khoản `BANNED` ở `UserDetails`, `signInOAuth`, `refresh` và validator token (**M1**).
2. **Ngắn hạn (Ưu tiên 2):**
   - Phân tách `ownerOnly` và `CLASS_ADMIN`; xóa `permissions` tồn dư khi hạ cấp vai trò (**M2**).
   - Giới hạn dữ liệu trả về của `GET` đơn xin nghỉ phép, minh chứng quỹ, minh chứng hoạt động ở Backend (**M5**).
   - Ngừng lộ `code`/chi tiết lớp `PRIVATE` ở gợi ý lớp (**M3**) và đồng bộ quyền `topics`/thống kê ở `/users/{userId}/profile` (**M4**).
   - Sửa lỗi SpEL `manageAbsenceRequest` & hợp nhất các controller trùng lặp (**M7**); bổ sung chặn `GROUP_LEADER` xóa `GROUP_LEADER` khác (**M6**).
   - Thu hồi phiên cũ khi đổi/đặt lại mật khẩu, bật cooldown OTP và thêm ràng buộc `UNIQUE` cho `users.email` (**M8**).
   - Kiểm tra URL scheme (`http`/`https`) cho `proof_url`/`avatar_url` (**M9**) và kiểm tra đồng thời extension + MIME + path normalization + `inline` whitelist khi tải/đọc tài liệu (**M10**).
3. **Trung hạn (Ưu tiên 3):**
   - Gỡ bỏ hoặc siết chặt các endpoint `@Deprecated` ở `BankController` (**L1**), chuyển `createClassUser` sang cơ chế lời mời (**L2**), rút ngắn TTL presigned URL và cân nhắc lại Office/Google Viewer với tài liệu lớp `PRIVATE` (**L3**), bổ sung rate limiting/CSP/cookie HttpOnly cho refresh token (**L4**), và chuẩn hóa `@PreAuthorize` tầng Service/dọn code chết (**L5**).
