package com.edusphere.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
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
        return new RestTemplate();
    }
}
