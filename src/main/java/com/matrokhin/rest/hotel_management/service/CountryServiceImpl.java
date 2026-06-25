package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.CountryDAO;
import com.matrokhin.rest.hotel_management.entity.Country;
import com.matrokhin.rest.hotel_management.json.request.CountryRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CountryServiceImpl implements CountryService{

    @Autowired
    private CountryDAO countryDAO;

    @Override
    public List<Country> getAll() {
        return countryDAO.getAll();
    }

    @Override
    @Transactional
    public Country create(CountryRequest countryRequest) {
        Country country = countryDAO.create(mapCountryRequestToCountry(countryRequest, null));
        return country;
    }

    @Override
    public Country getById(int id) {
        return countryDAO.getById(id);
    }


    private Country mapCountryRequestToCountry(CountryRequest countryRequest, Country country) {
        if (country == null) {
            country = new Country();
        }
        country.setCountry_name(countryRequest.getName());

        return country;
    }
}
