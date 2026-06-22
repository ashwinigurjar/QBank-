package com.qbank;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class QBankApplication {
    public static void main(String[] args) {
        SpringApplication.run(QBankApplication.class, args);
    }
}
