package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import java.net.URI;
import java.net.URLClassLoader;
import java.util.Arrays;
import java.util.Comparator;
import java.util.stream.Collectors;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.util.FileTypeUtils;
import com.mezon.classmanagement.backend.domain.moderation.service.FileModerationService;
import com.mezon.classmanagement.backend.infrastructure.chunk.service.ChunkService;
import com.mezon.classmanagement.backend.infrastructure.chunk.strategy.impl.ChunkByParagraphWithOverlapStrategy;
import com.mezon.classmanagement.backend.infrastructure.document_source.DocumentSource;
import dev.langchain4j.data.document.Document;
import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class FileInspection {
    public static final long MAX_BYTES = 100L * 1024 * 1024;
    private final Semaphore slots = new Semaphore(2);
    private final ClamScanner scanner;
    private final FileModerationService moderation;
    private final ChunkService chunker;
    private final ChunkByParagraphWithOverlapStrategy strategy;

    public record Checked(String mime, long size, List<String> chunks) {}

    public static class Rejected extends GlobalException {
        final boolean moderation;
        Rejected(boolean moderation) {
            super(Type.UNSUPPORTED_MEDIA, "File rejected");
            this.moderation = moderation;
        }
    }

    public Checked direct(MultipartFile file) {
        try (var input = file.getInputStream()) {
            return inspect(input, file.getOriginalFilename(), MAX_BYTES / 5);
        } catch (IOException unavailable) {
            throw new GlobalException(GlobalException.Type.UNAVAILABLE);
        }
    }

    public Checked inspect(InputStream in, String rawName, long limit) throws IOException {
        String name = FileTypeUtils.displayName(rawName);
        String ext = FileTypeUtils.extension(name);
        if (!slots.tryAcquire()) throw new IOException("Parser busy");
        try {
            Path dir = Files.createTempDirectory("inspect-");
            try {
                Path file = dir.resolve("input");
                long size = 0;
                try (var out = Files.newOutputStream(file)) {
                    byte[] bytes = new byte[65536];
                    for (int n; (n = in.read(bytes)) > 0;) {
                        size += n;
                        if (size > limit) throw new Rejected(false);
                        out.write(bytes, 0, n);
                    }
                }
                if (size == 0 || !scanner.clean(file)) throw new Rejected(false);
                String text = parse(file, ext);
                List<String> chunks = text.isBlank() ? List.of(name) : chunker.getChunkList(strategy, new DocumentSource(text) {
                    @Override public Document toDocument() { return Document.from(text); }
                });
                if (chunks.isEmpty() || chunks.size() > 32768) throw new Rejected(false);
                if (!moderation.allowsExtracted(List.of(name)) || !moderation.allowsExtracted(chunks)) throw new Rejected(true);
                return new Checked(FileTypeUtils.getMimeType(ext), size, chunks);
            } finally {
                try (var paths = Files.walk(dir)) {
                    for (Path item : paths.sorted(Comparator.reverseOrder()).toList()) Files.deleteIfExists(item);
                }
            }
        } finally {
            slots.release();
        }
    }

    static String parse(Path input, String ext) throws IOException {
        Path output = input.resolveSibling("text");
        String cp = System.getProperty("java.class.path");
        String main = ParserProcess.class.getName();
        if (ParserProcess.class.getResource("ParserProcess.class").toString().contains("BOOT-INF/classes")) {
            main = "org.springframework.boot.loader.launch.PropertiesLauncher";
        } else if (ParserProcess.class.getClassLoader() instanceof URLClassLoader loader) {
            cp = Arrays.stream(loader.getURLs()).filter(url -> url.getProtocol().equals("file"))
                    .map(url -> Path.of(URI.create(url.toString())).toString())
                    .collect(Collectors.joining(File.pathSeparator));
        }
        // A Java argument file keeps the Windows command line short even in an IDE.
        Path args = input.resolveSibling("classpath.args");
        Files.writeString(args, "-cp \"" + cp.replace('\\', '/') + "\"");
        var builder = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-Xmx384m", "-XX:ActiveProcessorCount=1", "-Djava.awt.headless=true",
                "-Djava.io.tmpdir=" + input.getParent(), "-Dloader.main=" + ParserProcess.class.getName(),
                "@" + args, main,
                input.toString(), ext, output.toString());
        builder.environment().keySet().removeIf(key -> !List.of("SystemRoot", "WINDIR", "PATH", "Path").contains(key));
        var process = builder.redirectOutput(ProcessBuilder.Redirect.DISCARD)
                .redirectError(ProcessBuilder.Redirect.DISCARD).start();
        try {
            if (!process.waitFor(60, TimeUnit.SECONDS) || process.exitValue() != 0) throw new Rejected(false);
            return Files.readString(output);
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            throw new IOException("Interrupted");
        } finally {
            if (process.isAlive()) process.destroyForcibly();
        }
    }
}
