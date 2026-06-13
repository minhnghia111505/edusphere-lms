package com.edusphere.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

/**
 * General application beans configuration.
 */
@Configuration
public class AppConfig {

    /**
     * RestTemplate bean — used by ChatbotService to call Gemini API.
     */
    @Bean
    public RestTemplate restTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);  // 5 seconds
        factory.setReadTimeout(30000); // 30 seconds
        return new RestTemplate(factory);
    }
}
