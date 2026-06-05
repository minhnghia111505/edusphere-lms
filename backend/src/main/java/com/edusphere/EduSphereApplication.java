package com.edusphere;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * EduSphere LMS — Main Application Entry Point
 */
@SpringBootApplication
@EnableAsync
@EnableScheduling
public class EduSphereApplication {

    public static void main(String[] args) {
        SpringApplication.run(EduSphereApplication.class, args);
    }
}
