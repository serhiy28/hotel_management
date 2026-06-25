package com.matrokhin.rest.hotel_management.json.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CityRequest {

    private String name;
    private int countryId;
}
