package com.matrokhin.rest.hotel_management.json.response;

import com.matrokhin.rest.hotel_management.entity.City;
import com.matrokhin.rest.hotel_management.entity.Country;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter

public class CountryResponse {

    private int id;
    private String name;
    private List<City> cities;

    public CountryResponse(Country country) {
        this.id = country.getId();
        this.name = country.getCountry_name();
        this.cities = country.getCities();
    }
}
