package com.matrokhin.rest.hotel_management.json.response;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class HotelSearchResponse {

    private int id;
    private String hotel_name;
    private String address;
    private int stars_rating;
    private int cityId;
    private Integer ownerId;
    private int totalRooms;
    private int availableRooms;
    private Double minAvailablePrice;
}
