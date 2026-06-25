package com.matrokhin.rest.hotel_management.configuration;

import com.matrokhin.rest.hotel_management.dao.UserDAO;
import com.matrokhin.rest.hotel_management.entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.LinkedHashMap;
import java.util.Map;

@Configuration
public class DemoUserPasswordInitializer {

    private static final String LEGACY_DEMO_HASH = "$2a$10$abcdefghijklmnopqrstuv";

    @Bean
    public ApplicationRunner demoPasswordUpgradeRunner() {
        return args -> {
            transactionTemplate.executeWithoutResult(status -> {
                Map<String, String> demoPasswords = new LinkedHashMap<>();
                demoPasswords.put("admin@hotel.local", "admin123");
                demoPasswords.put("owner@hotel.local", "owner123");
                demoPasswords.put("client@hotel.local", "client123");

                for (Map.Entry<String, String> entry : demoPasswords.entrySet()) {
                    User user = userDAO.getByEmail(entry.getKey());
                    if (user != null && LEGACY_DEMO_HASH.equals(user.getPassword())) {
                        user.setPassword(passwordEncoder.encode(entry.getValue()));
                        userDAO.save(user);
                    }
                }
            });
        };
    }

    @Autowired
    private UserDAO userDAO;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private TransactionTemplate transactionTemplate;
}
