package com.evosome.knowledgestudgeon.gateway.config;

import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.server.RouterFunction;
import org.springframework.web.reactive.function.server.ServerRequest;
import org.springframework.web.reactive.function.server.ServerResponse;
import reactor.core.publisher.Mono;

import static org.springframework.web.reactive.function.server.RequestPredicates.GET;
import static org.springframework.web.reactive.function.server.RequestPredicates.method;
import static org.springframework.web.reactive.function.server.RequestPredicates.path;
import static org.springframework.web.reactive.function.server.RouterFunctions.route;

@Configuration
public class GameStaticConfig {

    private static final String CACHE_IMMUTABLE = "public, max-age=31536000, immutable";
    private static final String CACHE_NO_STORE = "no-store";

    @Value("${ks.static.game-path:/app/static/game}")
    private String gamePath;

    @Bean
    public RouterFunction<ServerResponse> gameRoutes() {
        return route(GET("/"), req -> ServerResponse.status(301).header("Location", "/game/").build())
                .andRoute(GET("/game"), req -> ServerResponse.status(301).header("Location", "/game/").build())
                .andRoute(path("/healthz"), req -> ServerResponse.ok().bodyValue("ok\n"))
                .andRoute(path("/game/**").and(method(HttpMethod.GET).or(method(HttpMethod.HEAD))),
                        this::serveStatic);
    }

    private Mono<ServerResponse> serveStatic(ServerRequest request) {
        String uri = request.uri().getPath();
        String relative = uri.substring("/game/".length());

        if (relative.isEmpty() || relative.endsWith("/")) {
            relative = relative + "index.html";
        }

        Path base = Path.of(gamePath);
        Path filePath = base.resolve(relative).normalize();

        if (!filePath.startsWith(base)) {
            return ServerResponse.badRequest().bodyValue("Invalid path");
        }

        boolean isFallback = false;

        if (!Files.isRegularFile(filePath)) {
            filePath = base.resolve("index.html");
            isFallback = true;
        }

        if (!Files.isRegularFile(filePath)) {
            return ServerResponse.notFound().build();
        }

        Resource resource = new FileSystemResource(filePath);
        MediaType mediaType = MediaTypeFactory.getMediaType(filePath.getFileName().toString())
                .orElse(MediaType.APPLICATION_OCTET_STREAM);

        // Cache-Control:
        //   index.html (явный или fallback) → no-store
        //   хэшированные ассеты → immutable
        String fileName = filePath.getFileName().toString();
        String cacheControl = (fileName.equals("index.html") || isFallback)
                ? CACHE_NO_STORE
                : CACHE_IMMUTABLE;

        return ServerResponse.ok()
                .contentType(mediaType)
                .header("Cache-Control", cacheControl)
                .contentLength(filePath.toFile().length())
                .body(BodyInserters.fromResource(resource));
    }
}
