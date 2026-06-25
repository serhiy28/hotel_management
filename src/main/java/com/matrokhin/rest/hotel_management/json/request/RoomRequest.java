package com.matrokhin.rest.hotel_management.json.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RoomRequest {

    private String room_number;

    private String room_type;

    private Double price_per_night;

    private Integer capacity;

    private Boolean is_available;

    private Integer hotelId;
}
