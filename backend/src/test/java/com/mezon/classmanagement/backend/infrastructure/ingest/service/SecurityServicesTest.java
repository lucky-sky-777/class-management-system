package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import javax.imageio.ImageIO;
import software.amazon.awssdk.core.sync.RequestBody;
import com.mezon.classmanagement.backend.common.security.RateLimits;
import com.mezon.classmanagement.backend.config.RabbitConfig;
import com.mezon.classmanagement.backend.config.s3.S3Config;
import com.mezon.classmanagement.backend.config.s3.env.S3Env;
import java.nio.file.*;
import java.util.UUID;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.amqp.rabbit.connection.CachingConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitAdmin;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import static org.assertj.core.api.Assertions.*;

@EnabledIfEnvironmentVariable(named="LOCAL_SECURITY_SERVICES",matches="true")
class SecurityServicesTest {
    @Test
    void limitsAreShared() {
        var connection = new LettuceConnectionFactory("127.0.0.1",56381);
        connection.afterPropertiesSet();
        try {
            String key = UUID.randomUUID().toString();
            new RateLimits(new StringRedisTemplate(connection)).take("test",key,1,60);
            var second = new RateLimits(new StringRedisTemplate(connection));
            assertThatThrownBy(() -> second.take("test",key,1,60)).isInstanceOf(RateLimits.Limited.class);
        } finally {
            connection.destroy();
        }
    }

    @Test
    void deadLetterQueueReceivesRejectedMessage() {
        var connection = new CachingConnectionFactory("127.0.0.1",55672);
        try {
            var admin = new RabbitAdmin(connection);
            var config = new RabbitConfig();
            admin.declareQueue(config.deadLetters());
            admin.declareQueue(config.queue());
            var template = new RabbitTemplate(connection);
            String value = UUID.randomUUID().toString();
            template.convertAndSend(RabbitConfig.FILE_QUEUE, value);
            template.execute(channel -> {
                var delivery = channel.basicGet(RabbitConfig.FILE_QUEUE,false);
                channel.basicReject(delivery.getEnvelope().getDeliveryTag(),false);
                return null;
            });
            assertThat(template.receiveAndConvert("file.dead",5000)).isEqualTo(value);
        } finally {
            connection.destroy();
        }
    }

    @Test
    void s3StorageRoundTrip() {
        var env = new S3Env();
        env.endpoint="http://127.0.0.1:59001";
        env.accessKey=UUID.randomUUID().toString();
        env.secretKey=UUID.randomUUID().toString();
        env.region="us-east-1";
        String bucket="test-"+UUID.randomUUID();
        try (var s3 = new S3Config(env).s3Client()) {
            s3.createBucket(b -> b.bucket(bucket));
            s3.putObject(b -> b.bucket(bucket).key("file"),RequestBody.fromString("sample"));
            assertThat(s3.getObjectAsBytes(b -> b.bucket(bucket).key("file")).asUtf8String()).isEqualTo("sample");
            s3.deleteObject(b -> b.bucket(bucket).key("file"));
            s3.deleteBucket(b -> b.bucket(bucket));
        }
    }

    private void writePart(ZipOutputStream out, String name, String xml) throws IOException {
        out.putNextEntry(new ZipEntry(name));
        out.write(xml.getBytes(StandardCharsets.UTF_8));
        out.closeEntry();
    }

    @Test
    void detectsOfficeAndImageFromContent(@TempDir Path dir) throws Exception {
        Path file = dir.resolve("input");
        try (var out = new ZipOutputStream(Files.newOutputStream(file))) {
            writePart(out, "[Content_Types].xml", """
                <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
                  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
                  <Override PartName="/word/document.xml"
                     ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
                </Types>""");
            writePart(out, "_rels/.rels", """
                <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
                  <Relationship Id="rId1" Target="word/document.xml"
                     Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument"/>
                </Relationships>""");
            writePart(out, "word/document.xml", """
                <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
                  <w:body><w:p><w:r><w:t>Local Office preview</w:t></w:r></w:p></w:body>
                </w:document>""");
        }
        assertThat(FileInspection.parse(file, "docx")).contains("Local Office preview");
        assertThatThrownBy(() -> FileInspection.parse(file, "pptx")).isInstanceOf(FileInspection.Rejected.class);
        var image = new BufferedImage(5, 5, BufferedImage.TYPE_INT_RGB);
        ImageIO.write(image, "png", file.toFile());
        assertThat(FileInspection.parse(file, "png")).isEmpty();
    }

    @Test
    void scannerAndIsolatedParser(@TempDir Path dir) throws Exception {
        Path file = Files.writeString(dir.resolve("input"),"A local text document");
        assertThat(new ClamScanner("127.0.0.1",53310).clean(file)).isTrue();
        assertThat(FileInspection.parse(file,"txt")).contains("local text");
        assertThatThrownBy(() -> FileInspection.parse(file,"pdf")).isInstanceOf(FileInspection.Rejected.class);
    }
}
