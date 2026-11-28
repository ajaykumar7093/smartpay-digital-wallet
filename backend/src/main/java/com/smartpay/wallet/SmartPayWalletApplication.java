package com.smartpay.wallet;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@SpringBootApplication
@EnableTransactionManagement
public class SmartPayWalletApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartPayWalletApplication.class, args);
    }
}

