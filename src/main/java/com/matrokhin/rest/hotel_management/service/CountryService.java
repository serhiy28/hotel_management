package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.Country;
import com.matrokhin.rest.hotel_management.json.request.CountryRequest;

import java.util.List;

public interface CountryService {
    public List<Country> getAll();
    public Country create(CountryRequest country);

    public Country getById(int id);
}
