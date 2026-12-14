package com.banknova.auth.config;

import io.github.cdimascio.dotenv.Dotenv;
import io.github.cdimascio.dotenv.DotenvEntry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

/**
 * Loads {@code auth-service/.env} (or {@code ./.env}) into JVM system properties
 * before Spring Boot starts, so {@code ${GOOGLE_CLIENT_ID}} placeholders resolve.
 * Existing OS environment variables and system properties always win.
 */
public final class DotEnvBootstrap {

    private static final Logger log = LoggerFactory.getLogger(DotEnvBootstrap.class);

    private DotEnvBootstrap() {
    }

    public static void load() {
        Path directory = resolveDotEnvDirectory(Path.of("").toAbsolutePath().normalize());
        if (directory == null) {
            log.debug("No .env file found (looked under cwd and auth-service/). Skipping.");
            return;
        }

        Dotenv dotenv = Dotenv.configure()
                .directory(directory.toString())
                .filename(".env")
                .ignoreIfMalformed()
                .ignoreIfMissing()
                .load();

        int applied = 0;
        for (DotenvEntry entry : dotenv.entries()) {
            String key = entry.getKey();
            String value = entry.getValue();
            if (value == null || value.isBlank()) {
                continue;
            }
            // Prefer real environment / already-set system properties over .env
            if (System.getenv(key) != null || System.getProperty(key) != null) {
                continue;
            }
            System.setProperty(key, value);
            applied++;
        }

        log.info("Loaded {} entries from {}", applied, directory.resolve(".env").toAbsolutePath().normalize());
    }

    /**
     * Resolves when started from repo root ({@code mvn -pl auth-service}) or from
     * {@code auth-service/} (IDE / {@code cd auth-service}).
     */
    static Path resolveDotEnvDirectory(Path cwd) {
        List<Path> candidates = Stream.of(
                        cwd,
                        cwd.resolve("auth-service"),
                        cwd.getParent() != null ? cwd.getParent().resolve("auth-service") : null
                )
                .filter(Objects::nonNull)
                .toList();

        for (Path candidate : candidates) {
            if (Files.isRegularFile(candidate.resolve(".env"))) {
                return candidate;
            }
        }
        return null;
    }
}
