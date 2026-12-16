package com.evosome.knowledgestudgeon.gateway.filter;

import java.util.UUID;
import org.slf4j.MDC;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

/**
 * Сквозной correlation-id (замена proxy_set_header X-Correlation-Id $request_id в nginx).
 * Генерирует UUID если заголовок не прислан, добавляет в:
 * <ul>
 *   <li>Запрос к upstream (для логов сервисов)</li>
 *   <li>Ответ клиенту</li>
 *   <li>SLF4J MDC (для логов самого gateway)</li>
 * </ul>
 *
 * Реализует WebFilter (перехватывает ВСЕ запросы, включая статику)
 * и GlobalFilter (добавляет заголовок в проксируемые запросы).
 */
@Component
public class CorrelationIdFilter implements WebFilter, Ordered {

    public static final String HEADER = "X-Correlation-Id";
    private static final String MDC_KEY = "correlationId";

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        String cid = exchange.getRequest().getHeaders().getFirst(HEADER);
        if (cid == null || cid.isBlank()) {
            cid = UUID.randomUUID().toString().replace("-", "");
        }

        exchange.getResponse().getHeaders().set(HEADER, cid);

        ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                .header(HEADER, cid)
                .build();
        ServerWebExchange mutatedExchange = exchange.mutate().request(mutatedRequest).build();

        MDC.put(MDC_KEY, cid);
        return chain.filter(mutatedExchange)
                .doFinally(signal -> MDC.remove(MDC_KEY));
    }
}
