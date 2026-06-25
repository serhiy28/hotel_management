package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.City;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class CityDAOImpl implements CityDAO{


    @Autowired
    private EntityManager entityManager;
    @Override
    public City create(City city) {
        City newCity = entityManager.merge(city);
        city.setId(newCity.getId());
        return city;
    }

    @Override
    public City getById(int id) {
//        Query query = entityManager.createQuery("from City where id =: id");
//        query.setParameter("id", id);
        City city = entityManager.find(City.class, id);
        return city;
    }

    @Override
    public List<City> getAllCitiesByCountryId(int countryId) {
        Query query = entityManager.createQuery("from City where country.id =: countryId");
        query.setParameter("countryId", countryId);
        List<City> cities = query.getResultList();
        return cities;
    }
}
