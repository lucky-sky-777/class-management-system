package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.util.FileTypeUtils;
import com.mezon.classmanagement.backend.infrastructure.parser.impl.TikaV4XDocumentParser;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.zip.ZipInputStream;
import javax.imageio.ImageIO;
import org.apache.tika.Tika;

/** Runs in a separate JVM with a bounded heap and a hard deadline. */
public final class ParserProcess {
    private ParserProcess() {}

    public static void main(String[] args) throws Exception {
        Path file = Path.of(args[0]);
        String extension = args[1];
        String expected = FileTypeUtils.getMimeType(extension);
        if (extension.equals("docx") || extension.equals("pptx")) checkArchive(file);
        // A path lets Tika inspect Office containers. The temporary input has no filename suffix.
        String detected = new Tika().detect(file);
        if (!expected.equals(detected)) throw new IOException("Unexpected file type");
        String text;
        if (detected.startsWith("image/")) {
            try (var input = ImageIO.createImageInputStream(file.toFile())) {
                var reader = ImageIO.getImageReaders(input).next();
                try {
                    reader.setInput(input);
                    long pixels = (long) reader.getWidth(0) * reader.getHeight(0);
                    if (pixels > 25000000 || reader.read(0) == null) throw new IOException("Invalid image");
                } finally {
                    reader.dispose();
                }
            }
            text = "";
        } else {
            try (var in = Files.newInputStream(file)) {
                text = new TikaV4XDocumentParser().parse(in).text();
            }
        }
        if (text.length() > 5_000_000) throw new IOException("Text limit");
        Files.writeString(Path.of(args[2]), text);
    }

    private static void checkArchive(Path file) throws IOException {
        try (var zip = new ZipInputStream(Files.newInputStream(file))) {
            byte[] data = new byte[65536];
            long remaining = 500L * 1024 * 1024;
            int entries = 0;
            while (zip.getNextEntry() != null) {
                if (++entries > 10000) throw new IOException("Archive entry limit");
                for (int n; (n = zip.read(data)) > 0;) {
                    remaining -= n;
                    if (remaining < 0) throw new IOException("Archive expansion limit");
                }
            }
            if (entries == 0) throw new IOException("Empty archive");
        }
    }
}
