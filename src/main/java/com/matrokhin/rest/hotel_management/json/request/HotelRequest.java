package com.matrokhin.rest.hotel_management.json.request;

import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class HotelRequest {
    private String hotel_name;
    private String address;
    private int stars_rating;
    private int cityId;
    private Integer ownerId;
}
