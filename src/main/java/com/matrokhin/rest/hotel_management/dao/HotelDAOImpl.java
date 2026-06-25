package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Hotel;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class HotelDAOImpl implements HotelDAO{

    @Autowired
    private EntityManager entityManager;
    @Override
    public Hotel save(Hotel hotel) {
        Hotel newHotel = entityManager.merge(hotel);
        hotel.setId(newHotel.getId());
        return hotel;
    }

    @Override
    public List<Hotel> getAll() {
        Query query = entityManager.createQuery("from Hotel");
       List<Hotel> hotels = query.getResultList();
        return hotels;
    }

    @Override
    public Hotel getById(int id) {
        return entityManager.find(Hotel.class, id);
    }

    @Override
    public List<Hotel> getAllHotelsByCityId(int cityId) {
        Query query = entityManager.createQuery("from Hotel where city.id =: cityId");
        query.setParameter("cityId", cityId);
        List<Hotel> hotels = query.getResultList();
        return hotels;
    }

    @Override
    public List<Hotel> getAllHotelsByOwnerId(int ownerId) {
        Query query = entityManager.createQuery("from Hotel where owner.id = :ownerId");
        query.setParameter("ownerId", ownerId);
        return query.getResultList();
    }

    @Override
    public List<Hotel> searchHotels(Integer countryId, Integer cityId, Integer starRating, String hotelName) {
        Query query = entityManager.createQuery("""
                from Hotel h
                where (:countryId is null or h.city.country.id = :countryId)
                  and (:cityId is null or h.city.id = :cityId)
                  and (:starRating is null or h.star_rating = :starRating)
                  and (:hotelName is null or lower(h.hotel_name) like lower(concat('%', :hotelName, '%')))
                order by h.star_rating desc, h.hotel_name asc
                """);
        query.setParameter("countryId", countryId);
        query.setParameter("cityId", cityId);
        query.setParameter("starRating", starRating);
        query.setParameter("hotelName", hotelName);
        return query.getResultList();
    }
}
