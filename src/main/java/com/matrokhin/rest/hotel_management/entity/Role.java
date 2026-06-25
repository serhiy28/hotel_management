package com.matrokhin.rest.hotel_management.entity;

public enum Role {
    CLIENT, HOTEL_OWNER, ADMIN;

    @com.fasterxml.jackson.annotation.JsonCreator
    public static Role fromString(String value) {
        for (Role role : Role.values()) {
            if (role.name().equalsIgnoreCase(value)) {
                return role;
            }
        }
        throw new IllegalArgumentException("Invalid role: " + value);
    }
}
