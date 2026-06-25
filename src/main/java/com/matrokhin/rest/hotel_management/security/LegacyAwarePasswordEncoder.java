package com.matrokhin.rest.hotel_management.security;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

public class LegacyAwarePasswordEncoder implements PasswordEncoder {

    private final BCryptPasswordEncoder delegate = new BCryptPasswordEncoder();

    @Override
    public String encode(CharSequence rawPassword) {
        return delegate.encode(rawPassword);
    }

    @Override
    public boolean matches(CharSequence rawPassword, String encodedPassword) {
        if (encodedPassword == null) {
            return false;
        }

        try {
            if (delegate.matches(rawPassword, encodedPassword)) {
                return true;
            }
        } catch (IllegalArgumentException ignored) {
            // Legacy rows may contain plaintext or malformed demo hashes.
        }

        return rawPassword != null && rawPassword.toString().equals(encodedPassword);
    }
}
