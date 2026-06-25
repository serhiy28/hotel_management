package com.matrokhin.rest.hotel_management.configuration;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateSerializer;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@Configuration
public class DateConfig {

    private static final DateTimeFormatter API_FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE;
    private static final DateTimeFormatter LEGACY_FORMATTER = DateTimeFormatter.ofPattern("dd-MM-yyyy");

    @Bean
    public Jackson2ObjectMapperBuilderCustomizer jsonCustomizer() {
        return builder -> {
            builder.deserializerByType(LocalDate.class, new JsonDeserializer<>() {
                @Override
                public LocalDate deserialize(JsonParser parser, DeserializationContext context) throws IOException {
                    String rawValue = parser.getText();
                    if (rawValue == null || rawValue.isBlank()) {
                        return null;
                    }
                    return parseLocalDate(rawValue.trim());
                }
            });
            builder.serializerByType(LocalDate.class, new LocalDateSerializer(API_FORMATTER));
        };
    }

    private LocalDate parseLocalDate(String rawValue) throws IOException {
        try {
            return LocalDate.parse(rawValue, API_FORMATTER);
        } catch (DateTimeParseException ignored) {
        }

        try {
            return LocalDate.parse(rawValue, LEGACY_FORMATTER);
        } catch (DateTimeParseException exception) {
            throw new IOException("Unsupported date format: " + rawValue, exception);
        }
    }
}
