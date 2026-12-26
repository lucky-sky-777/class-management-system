package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import java.io.DataOutputStream;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class ClamScanner {
    private final InetSocketAddress endpoint;

    public ClamScanner(@Value("${clamav.host:localhost}") String host, @Value("${clamav.port:3310}") int port) {
        endpoint = new InetSocketAddress(host, port);
    }

    public boolean clean(Path file) throws IOException {
        try (Socket socket = new Socket(); var in = Files.newInputStream(file)) {
            socket.connect(endpoint, 3000);
            socket.setSoTimeout(60000);
            var out = new DataOutputStream(socket.getOutputStream());
            out.writeBytes("zINSTREAM\0");
            byte[] buffer = new byte[65536];
            for (int n; (n = in.read(buffer)) > 0;) {
                out.writeInt(n);
                out.write(buffer, 0, n);
            }
            out.writeInt(0);
            out.flush();
            var reply = socket.getInputStream();
            StringBuilder message = new StringBuilder();
            for (int b; (b = reply.read()) > 0 && message.length() < 1024;) message.append((char)b);
            if ("stream: OK".contentEquals(message)) return true;
            if (message.toString().endsWith(" FOUND")) return false;
            throw new IOException("Scanner unavailable");
        }
    }
}
