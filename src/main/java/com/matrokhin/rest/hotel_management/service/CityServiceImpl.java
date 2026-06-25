package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.CityDAO;
import com.matrokhin.rest.hotel_management.dao.CountryDAO;
import com.matrokhin.rest.hotel_management.entity.City;
import com.matrokhin.rest.hotel_management.json.request.CityRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CityServiceImpl implements CityService{
    @Autowired
    private CityDAO cityDAO;

    @Autowired
    private CountryDAO countryDAO;

    @Override
    @Transactional
    public City create(CityRequest city) {
        return cityDAO.create(mapCityRequestToCity(city, null));
    }

    @Override
    public City getById(int id) {
        return cityDAO.getById(id);
    }

    @Override
    @Transactional
    public List<City> getAllCitiesByCountryId(int countryId) {
        return cityDAO.getAllCitiesByCountryId(countryId);
    }


    private City mapCityRequestToCity(CityRequest cityRequest, City city) {
        if (city == null) {
            city = new City();
        }
        city.setCity_name(cityRequest.getName());
        city.setCountry(countryDAO.getById(cityRequest.getCountryId()));
        return city;
    }
}
