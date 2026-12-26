# Vận hành bảo mật ClassManagement

Tài liệu này áp dụng cho backend, worker tài liệu, frontend và proxy cùng phiên bản. Xem [ma trận quyền](AUTHORIZATION.md), [migrations](src/main/resources/db/migration) và [workflow](../.github/workflows/security.yml). Chưa đối chiếu V1 với database triển khai. Việc chạy thành công trên PostgreSQL tạm không thay thế diễn tập staging.

## Kiểm thử cách ly

Dùng Java 21, Gradle Wrapper của dự án, Node 22 trở lên và Docker Compose. Chạy từ `backend`. Không trỏ biến kiểm thử vào cơ sở dữ liệu của người dùng. Tài khoản thử phải tạo được schema và database. Các cổng của [compose.test.yaml](compose.test.yaml) chỉ bind loopback. Kiểm tra dung lượng trống và cấp đủ RAM cho cả Gradle, ClamAV và Docker trước khi chạy.

```powershell
$env:LOGIC_TEST_PASSWORD = [Guid]::NewGuid().ToString('N')
$env:LOGIC_TEST_USER = 'postgres'
$env:LOGIC_TEST_JDBC_URL = 'jdbc:postgresql://127.0.0.1:55439/postgres'
$env:LOCAL_SECURITY_SERVICES = 'true'
docker compose -f compose.test.yaml up -d --wait --wait-timeout 480
.\gradlew.bat --dependency-verification strict securityTest runtimeSbom bootJar
```

Sau khi xem `build/reports/tests/securityTest/index.html`, dọn đúng project kiểm thử bằng `docker compose -f compose.test.yaml down -v` khi biến môi trường trên vẫn còn. Không dùng lệnh dọn này cho deployment khác. Mở shell mới hoặc xóa các biến kiểm thử sau khi chạy. Nếu thiếu URL, nhóm LogicPostgresTest bị bỏ qua. Nếu thiếu `LOCAL_SECURITY_SERVICES=true`, nhóm SecurityPostgresTest và SecurityServicesTest bị bỏ qua. Nhóm tích hợp dùng PostgreSQL 16 có pgvector, Redis, RabbitMQ, ClamAV và S3Mock. Dùng HTTPS và tài khoản thử riêng để xác minh OAuth, SMTP, QR, AI và quyền bucket thật ở staging.

Trong `frontend`, chạy `npm ci`, `npm test`, `npm run audit` và `npm run build`. Frontend production dùng `/api` cùng origin theo mặc định. Nếu dùng origin riêng, đặt `VITE_API_URL` trước khi build, kiểm tra CORS, HTTPS, callback và cookie. Không đưa secret vào biến Vite.

## Cấu hình môi trường

- Phát triển dùng `compose.yaml`, profile `dev` và `.env` riêng. Đặt `RABBITMQ_HOST=rabbitmq` và cổng 5672 trong mạng Compose. Đặt `APP_ALLOWED_ORIGINS` theo origin thực tế. Cookie OAuth `__Host-oauth` có Secure, HttpOnly, SameSite=Lax và thời hạn 300 giây. Dùng HTTPS trong mọi thử nghiệm với tên miền thật.
- Production dùng [compose.production.yaml](compose.production.yaml). Chỉ reverse proxy nhận HTTPS cổng 443. Nginx thay header chuyển tiếp, Spring chỉ tin IP 172.30.80.2 của proxy. Khi đổi subnet, cập nhật cả hai cấu hình rồi kiểm tra IP trong hạn mức. Chỉ cho phép kết nối không TLS trên mạng nội bộ tin cậy cùng máy. Nếu tách host, dùng TLS có xác minh chứng thư cho Redis, RabbitMQ và đường truyền tới dịch vụ quét.
- Cấp các file trong `backend/secrets/` qua trình quản lý bí mật hoặc cơ chế cấp secret của hạ tầng. Compose cục bộ dùng file nguồn trên máy chủ. Hạn chế quyền đọc theo UID/GID dịch vụ, không commit, không ghi nội dung bí mật vào log, lịch sử shell, CI artifact hoặc Docker build context. Cặp `fullchain.pem` và `privkey.pem` thuộc proxy. Kiểm tra hạn chứng thư và quyền đọc trước khi thay mới.
- Secret `application.properties` được mount tại `/run/secrets/application.properties`. Dùng các khóa Spring dưới đây. Giá trị mặc định, tên biến môi trường tương ứng nằm trong [application.properties](src/main/resources/application.properties). Không dùng lại thông tin đăng nhập staging ở production.

| Nhóm | Khóa và yêu cầu |
|---|---|
| PostgreSQL | `spring.datasource.url`, `spring.datasource.username`, `spring.datasource.password`. Dùng JDBC với `sslmode=verify-full`, CA tin cậy và hostname đúng chứng thư. Tách tài khoản chạy migration có DDL khỏi tài khoản ứng dụng. Khi chạy Flyway riêng, đặt `spring.flyway.enabled=false` ở ứng dụng sau khi xác nhận đúng phiên bản. Hibernate vẫn kiểm tra schema. |
| JWT và CORS | `jwt.signer-key` có ít nhất 64 byte ngẫu nhiên cho HS512. `app.allowed-origins` chỉ gồm các origin HTTPS hợp lệ, phân cách bằng dấu phẩy, không kèm đường dẫn. Chỉ cấp `APP_CATALOG_MANAGER_IDS` cho người quản lý danh mục. |
| OAuth | Đặt đủ `client-id`, `client-secret`, `redirect-uri`, `auth-url`, `token-url`, `user-info-url` dưới cả `google.` và `mezon.`. Đăng ký chính xác callback HTTPS `/api/auth/google/callback` và `/api/auth/mezon/callback`. Google dùng PKCE S256. Xác nhận khả năng PKCE của Mezon trước khi thay đổi tích hợp. |
| AI và danh mục | `gemini.api-key`, `gemini.api-hyde-key`, `gemini.api-key-list`, `gemini.embedding-url`, `gemini.batch-embedding-url`. Thiết lập giới hạn chi phí và rà soát hợp đồng lưu giữ dữ liệu. Cấu hình `dlpl.api-key` khi cần. |
| Lưu trữ và thư | `s3.endpoint`, `s3.region`, `s3.access-key`, `s3.secret-key`, `spring.mail.username`, `spring.mail.password`. SMTP bắt buộc STARTTLS và xác thực máy chủ. Dùng HTTPS cho S3 và API bên ngoài. |
| Mạng dữ liệu | `spring.rabbitmq.password` của class_app và `spring.data.redis.password` phải khớp secret của từng dịch vụ. Compose đặt host, port và virtual host. |

### Dịch vụ nội bộ

1. Cấu hình `rabbitmq.conf` với vhost `classmanagement`, tài khoản ứng dụng riêng `class_app` và mật khẩu mạnh. Trên node mới, dùng bootstrap được kiểm soát hoặc nhập definitions. Không trao tag quản trị cho ứng dụng. Dùng tài khoản vận hành đặt quyền trên đúng vhost. Ví dụ cấu hình cho exchange mặc định và hai queue hiện tại.

   ```sh
   rabbitmqctl set_permissions -p classmanagement class_app '^file\.(queue|dead)$' '^(amq\.default|file\.dead)$' '^file\.queue$'
   ```

   Xác minh ứng dụng khai báo queue, publish có confirm, consume và dead-letter được nhưng không đọc được queue của hệ thống khác. Trước khi đổi từ queue cũ, ngừng producer, đợi xử lý hết tin hoặc đối chiếu từng tin với outbox rồi chuyển sang vhost mới. Queue đã tồn tại với tham số khác có thể bị RabbitMQ từ chối khai báo lại. Tin cũ thiếu `generation` phải tạo lại từ công việc đã xác minh.

2. File `redis.conf` cần mật khẩu hoặc ACL tương ứng, `protected-mode yes`, persistence, `maxmemory` thấp hơn giới hạn container và `maxmemory-policy noeviction`. Không công khai cổng. Kiểm tra từ hai instance cùng dùng bộ đếm. Khi mất Redis, các API áp dụng hạn mức trả 503. Worker kiểm tra Redis trước khi gửi embedding.
3. Kiểm tra chữ ký ClamAV cập nhật, dịch vụ trả PONG và giới hạn INSTREAM/tệp ít nhất 100 MiB, tổng scan 600 MiB, bật cảnh báo khi vượt ngưỡng. Chạy thử tệp hợp lệ và tệp bị từ chối theo quy trình của đơn vị. Parser chạy JVM con, heap 384 MiB, một CPU hoạt động, tối đa 60 giây mỗi tệp. Đây vẫn là tiến trình cùng UID với ứng dụng. Cô lập máy chủ và quyền truy cập mạng theo mô hình triển khai.
4. Tạo bucket private trước, bật chặn truy cập công khai, mã hóa, phiên bản và chính sách vòng đời. Đối chiếu [IAM mẫu](ops/s3-policy.json) với bucket và prefix thực tế. Kiểm tra request ẩn danh bị từ chối, quyền ký GET và truy cập tài liệu đúng prefix. Không cho tài khoản khác thay nội dung object sau khi quét. URL đã ký có hiệu lực tối đa 15 phút, kể cả sau khi thành viên rời lớp. Nếu cần chặn sớm, cô lập object hoặc áp chính sách từ chối ngay tại kho lưu trữ.

## Chuyển đổi dữ liệu và phát hành

1. Chụp bản sao lưu nhất quán, mã hóa, kèm phiên bản đối tượng S3, outbox, cấu hình queue và các mốc thời gian. Thử khôi phục vào staging cách ly, chặn egress tới AI và SMTP thật. Ghi nhận thời gian khôi phục, số bản ghi và các tệp thiếu. Chạy [preflight.sql](ops/preflight.sql) bằng tài khoản chỉ đọc. Kiểm tra tài khoản OAuth bất thường bằng quy trình xác minh riêng, không tự gộp.
2. Database trống chạy Flyway V1–V8. Với database có dữ liệu và chưa có lịch sử Flyway, đối chiếu schema, extension, constraint, index và trigger với V1. Chỉ sau khi đúng mới chạy lệnh `flyway -baselineVersion=1 baseline` trên đúng database, dùng cấu hình kết nối đã cấp qua secret, rồi chạy `info`, `migrate`, `validate` với thư mục `src/main/resources/db/migration`. Không bật baseline tự động. Không chạy `database.txt` hoặc `flyway clean`. Với database đã có lịch sử, kiểm tra phiên bản và checksum trước khi migrate.
3. Trong cửa sổ chuyển đổi, chặn ghi và upload, dừng worker cũ, kiểm tra outbox và queue, sao lưu lần cuối. V2–V4 vô hiệu refresh cũ, OTP và mã OAuth chưa dùng, xóa cột token OAuth nguyên bản. JWT cũ không có phiên hợp lệ. Thông báo đăng nhập lại. Không khởi động phiên bản cũ cần cột đã bỏ.
4. V5 cách ly tệp từng ở trạng thái UPLOADED bằng `needs_rescan`. V6 tắt AI cho PRIVATE, giữ AI cho PUBLIC và tạo hàng đợi xử lý chỉ mục. V7 giữ lịch sử nhưng loại lượt thiếu nguồn khỏi ngữ cảnh mới. V8 thêm token gợi ý và audit. Kiểm tra lại dữ liệu mẫu, số lượng tài liệu cách ly và chính sách từng lớp, đặc biệt khi dữ liệu cũ có nguồn ngoài hệ thống.
5. Triển khai đồng bộ client, backend và worker cùng phiên bản. Có thể đặt `APP_WORKERS_ENABLED=false` khi khởi động backend lần đầu để tạm dừng consumer, outbox và AI. Chặn lưu lượng tại proxy cho đến khi kiểm tra xong. Xác nhận chứng thư, giới hạn proxy, health nội bộ, đăng nhập, thu hồi phiên, quyền lớp, dữ liệu cũ và hành vi AI trước khi bật worker bằng cách tạo lại backend với cờ bật.
6. Sau khi xác minh kho tệp và scanner, chạy [rescan.sql](ops/rescan.sql) từng lô tối đa 100 tệp. Đợi xử lý và kiểm tra lỗi trước lô tiếp theo. Không đổi trực tiếp trạng thái sang PASSED. Kiểm tra cả tài liệu thiếu object và tệp bị từ chối. Bật lại upload sau khi đối chiếu dung lượng và hàng đợi. Xác nhận không có yêu cầu ra ngoài cho lớp PRIVATE tắt AI bằng log đếm tại mock hoặc egress proxy. Không log payload.
7. Chỉ mở phát hành khi CI thành công, đã xử lý hoặc đánh giá chính thức mọi phát hiện High/Critical, xác minh nguồn gốc thư viện cục bộ, diễn tập rollback và kiểm thử tải trên cấu hình tương đương. Kiểm thử tải đăng nhập, upload đồng thời, chờ queue, truy vấn tìm kiếm/RAG, giới hạn 429, lỗi Redis 503, bộ nhớ parser và dung lượng đĩa. Lưu số liệu độ trễ p95/p99, tỷ lệ lỗi, throughput và chi phí để hiệu chỉnh.

## Theo dõi và xử lý sự cố

- Theo dõi theo mã trạng thái, request ID và thời gian xử lý. Cảnh báo khi 401, 403, 429 hoặc 503 tăng, queue chờ lâu, `file.dead` có tin, scanner mất kết nối, chữ ký cũ, số tệp lỗi hoặc chi phí AI tăng. Không thu Authorization, token, cookie, OTP, mật khẩu, URL ký, query string, nội dung tài liệu hay câu hỏi AI. Kiểm tra cả app, proxy, log collector và Docker. Tách quyền đọc volume `audit-data` và bảng `security_audit` khỏi người chỉ xem log vận hành. Sao lưu audit theo chính sách của tổ chức. Appender cục bộ luân chuyển theo ngày, tối đa 30 ngày hoặc 500 MiB.
- Hạn mức ban đầu gồm 5 lần sai đăng nhập/5 phút/tài khoản, 30 đăng nhập/phút/IP, 5 đăng ký/giờ/IP, 3 yêu cầu quên mật khẩu/15 phút/tài khoản, tối đa 5 lần nhập sai/mã, 30 refresh/phút/phiên. Mỗi người có tối đa 5 upload, 10 câu hỏi RAG và 60 lượt tìm kiếm/phút. QR giới hạn 30/phút/IP. Tôn trọng `Retry-After`. OTP có hạn 10 phút và gửi lại sau ít nhất 60 giây.
- Upload tối đa 20 tệp, 100 MiB/tệp, 500 MiB/request tính cả multipart. Trích xuất nhãn trực tiếp tối đa 20 MiB. Mặc định `upload.user-bytes=1073741824`, `upload.class-bytes=10737418240`. Parser giới hạn 5 triệu ký tự và 500 MiB dữ liệu ZIP sau giải nén. Xem Office qua văn bản đã trích xuất nên không giữ định dạng trang.
- Thu hồi ngay một phiên bằng câu lệnh có tham số `update auth_sessions set revoked_at=now() where id=:session_id and user_id=:user_id and revoked_at is null`. Bỏ điều kiện ID phiên khi cần thu hồi toàn bộ tài khoản đã xác minh. Nếu tài khoản bị chiếm quyền, khóa tài khoản, kiểm tra audit, làm mới thông tin xác thực rồi xác minh đăng nhập lại. Khi nghi lộ khóa ký, xoay khóa trên mọi instance, hủy các phiên liên quan, OTP và mã OAuth, kiểm tra log theo khoảng thời gian ảnh hưởng. Xoay các secret khác tại nhà cung cấp, cấp lại secret cho dịch vụ và vô hiệu khóa cũ.
- Worker bỏ qua tin trùng hoặc sai UUID. Lỗi scan tạm thời cần sửa dịch vụ rồi dùng API retry với người có quyền. Tệp bị từ chối phải thay mới. Upload dở quá hai giờ chuyển ERROR. Outbox thử upload/publish tối đa ba lần, giữ dữ liệu upload lỗi tạm thời để thử lại. Với DELETE hết 10 lần, đối chiếu object và việc xóa tài liệu rồi đặt lại `attempts=0, next_attempt=now()` trên đúng ID công việc. Không phát lại hàng loạt tin DLQ. AI thử tối đa ba lần. Sau khi sửa nguyên nhân và kiểm tra chính sách, đặt lại số lần, lịch thử và `generation=gen_random_uuid()` trên đúng dòng `ai_jobs`.
- Khi phát hiện dữ liệu bị gửi sai phạm vi, chặn egress, tạm dừng worker, tắt AI ở lớp liên quan và kiểm tra dấu vết trong audit. Việc xóa vector cục bộ không thu hồi dữ liệu đã gửi trước đó. Phối hợp nhà cung cấp để xác minh lưu giữ và xóa dữ liệu theo quy trình sự cố.
- Khi rollback, chặn ghi và egress, dừng worker, dùng bản ứng dụng tương thích với schema hiện tại. Nếu cần phục hồi database, thực hiện trên bản sao cách ly trước, đối chiếu phiên bị thu hồi, tài khoản bị khóa, thay đổi quyền, chính sách AI và trạng thái tệp sau thời điểm backup. Không phục hồi token cũ hoặc cho phép AI chỉ vì bản sao từng bật. Chạy lại migration phù hợp, kiểm tra tính nhất quán của S3, outbox, queue và đăng nhập trước khi chuyển lưu lượng.

### Khóa JWT trong lịch sử Git

Gitleaks phát hiện cùng một giá trị gán trực tiếp cho khóa JWT trong các commit `dbcd5892`, `07a65574`, `31980499`. Cấu hình production từ chối giá trị đó qua SHA-256. Không tái sử dụng khóa này. Cảnh báo ở `01c39775` là dòng mật khẩu trống trong file mẫu. Bản mẫu hiện tại đã tách phần cấu hình để tránh nhận diện nhầm. Không vô hiệu hóa kiểm tra Git vì kết quả của mã hiện tại khác với lịch sử.

Trước phát hành, xác minh và thay khóa ở mọi môi trường từng dùng, thu hồi phiên, kiểm tra truy cập trong thời gian bị ảnh hưởng và ghi nhận bằng chứng xử lý. Việc xử lý lịch sử Git cần chủ kho phối hợp với những người giữ bản sao, nhánh và bản phát hành. Không đưa khóa cũ vào ticket, nhật ký hoặc bộ kiểm thử. Giữ chặn phát hành cho đến khi có kết quả xử lý được phê duyệt.

## Kiểm kê phần mềm

Gradle xác minh SHA-256 từ `gradle/verification-metadata.xml`, checksum bản phân phối Wrapper và JAR VnCoreNLP. SHA-256 hiện tại của `libs/VnCoreNLP/VnCoreNLP-Gradle-1.2.jar` là `2568c02cd5a1d7cdc0af3e821ada5857ed13f3a9a6ad790d282c1768fbf5da48`. Đây là dấu vân tay của bản trong repo. Chưa có bằng chứng phát hành hoặc bản dựng tái lập từ nguồn đáng tin cậy. Cần đối chiếu nguồn trước khi duyệt phát hành. Khi cập nhật dependency, kiểm tra chênh lệch metadata với nguồn chính thức trước khi chấp nhận.

Tác vụ `runtimeSbom` ghi `build/reports/runtime.cdx.json` với SHA-256 của từng thư viện runtime, gồm cả JAR cục bộ. Workflow kiểm tra checksum Wrapper, lập cây runtimeClasspath, tạo SBOM CycloneDX, chạy Gitleaks, OWASP Dependency-Check và Trivy trên ứng dụng hoặc image. Cấu hình bảo vệ nhánh và pipeline phát hành để bắt buộc các job này thành công. Nếu thiếu cơ sở dữ liệu lỗ hổng hoặc scanner lỗi, không coi lần chạy là đạt.
