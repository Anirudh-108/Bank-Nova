package com.banknova.auth.config;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class DotEnvBootstrapTest {

    @TempDir
    Path tempDir;

    @Test
    void resolveDotEnvDirectory_findsEnvInAuthServiceSubfolder() throws Exception {
        Path authService = tempDir.resolve("auth-service");
        Files.createDirectories(authService);
        Files.writeString(authService.resolve(".env"), "GOOGLE_CLIENT_ID=dummy\n");

        assertEquals(authService, DotEnvBootstrap.resolveDotEnvDirectory(tempDir));
    }

    @Test
    void resolveDotEnvDirectory_findsEnvInCwd() throws Exception {
        Files.writeString(tempDir.resolve(".env"), "GOOGLE_CLIENT_ID=dummy\n");

        assertEquals(tempDir, DotEnvBootstrap.resolveDotEnvDirectory(tempDir));
    }

    @Test
    void resolveDotEnvDirectory_returnsNullWhenMissing() {
        assertNull(DotEnvBootstrap.resolveDotEnvDirectory(tempDir));
    }

    @Test
    void load_doesNotThrowWhenEnvMissing() {
        assertDoesNotThrow(DotEnvBootstrap::load);
    }
}
