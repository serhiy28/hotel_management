package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Country;

import java.util.List;

public interface CountryDAO {

    public List<Country> getAll();
    public Country create(Country country);

    public Country getById(int id);

}
