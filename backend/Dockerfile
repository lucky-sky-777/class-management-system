# ============================================================
# GIAI ĐOẠN 1: BUILD (Sử dụng image có sẵn Gradle và JDK 21)
# ============================================================
FROM gradle:9.4.1-jdk21 AS builder

WORKDIR /app

# Copy các file cấu hình Gradle trước để tận dụng cache của Docker
# (Lớp này chỉ bị vô hiệu hóa khi các file build.gradle thay đổi)
COPY build.gradle.kts settings.gradle.kts ./
COPY gradle ./gradle
COPY gradlew ./

# Cấp quyền thực thi cho gradlew (cần thiết trên Linux)
RUN chmod +x gradlew

# Tải trước các dependency (giúp build nhanh hơn ở các lần sau)
RUN ./gradlew dependencies --no-daemon

# Copy toàn bộ source code và thư mục models vào
# (models không cần cho việc build JAR, nhưng copy để dùng cho bước sau)
COPY src ./src
COPY libs ./libs

# Build file JAR (bỏ qua test để tăng tốc độ)
RUN ./gradlew bootJar --no-daemon -x test

# ============================================================
# GIAI ĐOẠN 2: RUNTIME (Sử dụng image JRE 21 siêu nhẹ)
# ============================================================
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=builder /app/build/libs/*.jar app.jar

# Giải nén fat jar: các thư viện (gồm VnCoreNLP-Gradle-1.2.jar) thành file thật trong /app/extracted/lib
RUN java -Djarmode=tools -jar app.jar extract --destination /app/extracted \
    && rm app.jar

# VnCoreNLP đọc models tại <thư mục chứa VnCoreNLP-Gradle-1.2.jar>/models
COPY --from=builder /app/libs/VnCoreNLP/models /app/extracted/lib/models

RUN useradd --system --create-home --user-group appuser
USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/extracted/app.jar"]