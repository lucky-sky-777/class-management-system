import groovy.json.JsonOutput
import org.gradle.api.artifacts.component.ModuleComponentIdentifier
import java.security.MessageDigest

plugins {
    java
    id("org.springframework.boot") version "4.1.4"
    id("io.spring.dependency-management") version "1.1.7"
}

group = "com.mezon.classmanagement"
version = "0.0.1"
description = "backend"

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(21)
    }
}

repositories {
    mavenCentral()
}

val springCloudVersion by extra("2025.1.2")
val tikaVersion by extra("4.1.0")
val springAiVersion by extra("2.0.1")

dependencies {
    constraints {
        implementation("org.xerial.snappy:snappy-java:1.1.10.13") {
            because("Keep transitive Snappy decompression on the patched 1.1.10 line")
        }
    }

    implementation("org.springframework.boot:spring-boot-starter")
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-flyway")
    runtimeOnly("org.flywaydb:flyway-database-postgresql")
    implementation("org.springframework.boot:spring-boot-starter-data-redis")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-security")
    implementation("org.springframework.boot:spring-boot-starter-oauth2-resource-server")
    implementation("org.springframework.boot:spring-boot-starter-security-oauth2-client")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("org.springframework.boot:spring-boot-starter-webflux")
    implementation("org.springframework.boot:spring-boot-starter-actuator")


    implementation("org.projectlombok:lombok")
    implementation("com.nimbusds:nimbus-jose-jwt:10.0.2")
    implementation("org.mapstruct:mapstruct:1.6.3")

    implementation("com.twelvemonkeys.imageio:imageio-webp:3.12.0")
    implementation("org.apache.poi:poi:5.5.1")
    implementation("org.apache.tika:tika:$tikaVersion")
    implementation("org.apache.tika:tika-serialization:$tikaVersion")
    implementation("org.apache.tika:tika-core:$tikaVersion")
    implementation("org.apache.tika:tika-parsers-standard-package:${tikaVersion}")
    implementation("dev.langchain4j:langchain4j:1.21.0")
    implementation("dev.langchain4j:langchain4j-core:1.21.0")
    implementation("dev.langchain4j:langchain4j-open-ai:1.21.0")
    //implementation("dev.langchain4j:langchain4j-easy-rag:1.17.1-beta27")
    implementation("dev.langchain4j:langchain4j-google-ai-gemini:1.21.0")
    //implementation("dev.langchain4j:langchain4j-google-genai:1.21.0")
    //implementation("dev.langchain4j:langchain4j-document-parser-apache-tika:1.21.0-beta31")

    implementation("io.minio:minio:9.0.3")
    implementation("software.amazon.awssdk:s3:2.55.6")
    implementation("com.google.guava:guava:33.7.2-jre")

    implementation("org.springframework.ai:spring-ai-model")

    implementation("org.springframework.security:spring-security-crypto")
    implementation("org.springframework.boot:spring-boot-starter-amqp")
    //implementation("org.springframework.cloud:spring-cloud-starter-gateway-server-webmvc")

    implementation("ai.djl.sentencepiece:sentencepiece:0.36.0")
    implementation("org.apache.lucene:lucene-core:10.5.0")
    //implementation("org.apache.lucene:lucene-queryparser:10.5.0")
    implementation("org.apache.lucene:lucene-analysis-common:10.5.0")
    implementation("commons-validator:commons-validator:1.10.1")
    implementation(files("libs/VnCoreNLP/VnCoreNLP-Gradle-1.2.jar"))

    implementation("org.hibernate.orm:hibernate-vector")
    implementation("com.pgvector:pgvector:0.1.6")

    implementation("com.google.genai:google-genai:1.76.0")

    implementation("io.github.elki-project:elki:0.8.0")

    //implementation("org.hibernate.orm:hibernate-vector:7.4.7.Final")

    //implementation("org.springframework.boot:spring-boot-starter-oauth2-resource-server")
    testImplementation("org.springframework.security:spring-security-test")
    testImplementation("io.projectreactor:reactor-test")
    testImplementation("org.springframework.amqp:spring-rabbit-test")
    annotationProcessor("org.mapstruct:mapstruct-processor:1.6.3")
    compileOnly("org.projectlombok:lombok")
    annotationProcessor("org.projectlombok:lombok-mapstruct-binding:0.2.0")

    //implementation("com.fasterxml.jackson.core:jackson-databind")
    implementation("com.fasterxml.jackson.datatype:jackson-datatype-jsr310")

    annotationProcessor("org.projectlombok:lombok")
    //implementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation("org.springframework.boot:spring-boot-starter-test")
    runtimeOnly("org.postgresql:postgresql")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")

    implementation("org.springframework.boot:spring-boot-starter-mail")
}
dependencyManagement {
    imports {
        mavenBom("org.springframework.cloud:spring-cloud-dependencies:$springCloudVersion")
        mavenBom("org.springframework.ai:spring-ai-bom:$springAiVersion")
    }
}

tasks.withType<Test> {
    useJUnitPlatform()
    systemProperty("user.timezone", "UTC")
}

tasks.withType<JavaCompile> {
    options.annotationProcessorPath = configurations.annotationProcessor.get()
}

val verifyVendoredJar by tasks.registering {
    val artifact = layout.projectDirectory.file("libs/VnCoreNLP/VnCoreNLP-Gradle-1.2.jar")
    inputs.file(artifact)
    doLast {
        val bytes = MessageDigest.getInstance("SHA-256").digest(artifact.asFile.readBytes())
        check(bytes.joinToString("") { "%02x".format(it) } ==
            "2568c02cd5a1d7cdc0af3e821ada5857ed13f3a9a6ad790d282c1768fbf5da48") {
            "Unreviewed VnCoreNLP artifact"
        }
    }
}

tasks.compileJava { dependsOn(verifyVendoredJar) }

tasks.processResources {
    exclude("static/*.html")
}

tasks.bootJar {
    exclude("**/*.docx", "**/*.pdf", "**/dog.png", "**/input.txt")
}

tasks.register<Test>("securityTest") {
    description = "Offline regressions and opt-in isolated service tests"
    testClassesDirs = sourceSets.test.get().output.classesDirs
    classpath = sourceSets.test.get().runtimeClasspath
    include(
        "**/ForgotPasswordAuthTest.class",
        "**/ClassUserServiceTest.class",
        "**/ClassSuggestionServiceTest.class",
        "**/AuthorityChangeTest.class",
        "**/AuthorizationRoutesTest.class",
        "**/ClassAccessPolicyTest.class",
        "**/DomainSecurityRegressionTest.class",
        "**/HttpSecurityRegressionTest.class",
        "**/OAuthSecurityRegressionTest.class",
        "**/ServiceSecurityRegressionTest.class",
        "**/DirectoryServiceTest.class",
        "**/DocumentServiceTest.class",
        "**/ExceptionResponseTest.class",
        "**/FollowerServiceTest.class",
        "**/FollowingServiceTest.class",
        "**/FriendServiceTest.class",
        "**/FriendSuggestionServiceTest.class",
        "**/GeminiEmbeddingHttpClientTest.class",
        "**/DocumentFlowTest.class",
        "**/KeywordModerationServiceTest.class",
        "**/FileModerationServiceTest.class",
        "**/SearchServiceRegressionTest.class",
        "**/LogicPostgresTest.class",
        "**/SecurityPostgresTest.class",
        "**/SecurityServicesTest.class",
        "**/SecurityControlsTest.class"
    )
    outputs.upToDateWhen { false }
}

// Include local files and their digests even when a binary has no Maven metadata.
tasks.register("runtimeSbom") {
    group = "verification"
    dependsOn(verifyVendoredJar)
    val artifacts = configurations.runtimeClasspath.get().incoming.artifacts.resolvedArtifacts
    val output = layout.buildDirectory.file("reports/runtime.cdx.json")
    inputs.files(configurations.runtimeClasspath)
    outputs.file(output)
    doLast {
        val components = artifacts.get().sortedBy { it.file.name }.map { artifact ->
            val module = artifact.id.componentIdentifier as? ModuleComponentIdentifier
            val digest = MessageDigest.getInstance("SHA-256")
            artifact.file.inputStream().buffered().use { input ->
                val buffer = ByteArray(65536)
                while (true) {
                    val size = input.read(buffer)
                    if (size < 0) break
                    digest.update(buffer, 0, size)
                }
            }
            val hash = digest.digest().joinToString("") { "%02x".format(it) }
            val component = mutableMapOf<String, Any>(
                "type" to "library",
                "bom-ref" to "sha256:$hash",
                "name" to (module?.module ?: artifact.file.name),
                "hashes" to listOf(mapOf("alg" to "SHA-256", "content" to hash))
            )
            if (module != null) {
                component["group"] = module.group
                component["version"] = module.version
                component["purl"] = "pkg:maven/${module.group}/${module.module}@${module.version}"
            }
            component
        }.distinctBy { it["bom-ref"] }
        val bom = mapOf("bomFormat" to "CycloneDX", "specVersion" to "1.5", "version" to 1, "components" to components)
        output.get().asFile.writeText(JsonOutput.prettyPrint(JsonOutput.toJson(bom)))
    }
}
