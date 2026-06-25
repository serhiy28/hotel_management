package com.matrokhin.rest.hotel_management.json.response;

import com.matrokhin.rest.hotel_management.entity.City;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CityResponse {

    private int id;
    private String name;
    private int countryId;

    public CityResponse(City city) {
        this.id = city.getId();
        this.name = city.getCity_name();
        this.countryId = city.getCountry().getId();
    }
}
