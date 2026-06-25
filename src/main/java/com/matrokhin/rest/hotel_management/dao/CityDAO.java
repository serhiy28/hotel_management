package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.City;

import java.util.List;

public interface CityDAO {
    public City create(City city);
    public City getById(int id);

    public List<City> getAllCitiesByCountryId(int countryId);
}
