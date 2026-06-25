package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Country;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class CountryDAOImpl implements CountryDAO{
    @Autowired
    private EntityManager entityManager;

    @Override
    public List<Country> getAll() {
        Query query = entityManager.createQuery("from Country ");
        List<Country> countries = query.getResultList();
        return countries;
    }

    @Override
    public Country create(Country country) {
        Country newCountry = entityManager.merge(country);
        country.setId(newCountry.getId());
        return country;
    }

    @Override
    public Country getById(int id) {
        Country country = entityManager.find(Country.class, id);
        return country;
    }
}
