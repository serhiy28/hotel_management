package com.matrokhin.rest.hotel_management.entity;

public enum Status {

    CONFIRMED, PENDING, CANCELLED;

    @com.fasterxml.jackson.annotation.JsonCreator
    public static Status fromString(String value) {
        for (Status status : Status.values()) {
            if (status.name().equalsIgnoreCase(value)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid status: " + value);
    }
}
