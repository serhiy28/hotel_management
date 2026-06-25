package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.City;
import com.matrokhin.rest.hotel_management.json.request.CityRequest;

import java.util.List;

public interface CityService {

    public City create(CityRequest city);

    public City getById(int id);

    public List<City> getAllCitiesByCountryId(int countryId);
}
