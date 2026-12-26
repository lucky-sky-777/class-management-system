FROM eclipse-temurin:21-jdk@sha256:a23dfdaf46f0fed2a5332565fe504fc02cfe0149ca68f6a58722ab96020cf68d AS build
WORKDIR /app
COPY gradle gradle
COPY gradlew build.gradle.kts settings.gradle.kts ./
RUN echo '55243ef57851f12b070ad14f7f5bb8302daceeebc5bce5ece5fa6edb23e1145c  gradle/wrapper/gradle-wrapper.jar' | sha256sum -c -
COPY libs libs
COPY src/main src/main
RUN sh gradlew bootJar --no-daemon && cp build/libs/*.jar app.jar && java -Djarmode=tools -jar app.jar extract --destination /app/extracted

FROM eclipse-temurin:21-jre@sha256:29a28010cbba870b62ada5c495c258393aef8476c9ba886059de4901024bbd6b
WORKDIR /app
RUN useradd --uid 10001 --system --create-home --user-group appuser && install -d -m 0700 -o appuser -g appuser /app/audit
COPY --from=build /app/extracted /app/extracted
COPY --from=build /app/libs/VnCoreNLP/models /app/extracted/lib/models
USER appuser
EXPOSE 8080
ENTRYPOINT ["java","-Duser.timezone=UTC","-jar","/app/extracted/app.jar"]
