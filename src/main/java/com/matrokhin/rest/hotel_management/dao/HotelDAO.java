package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Hotel;

import java.util.List;

public interface HotelDAO {

    public Hotel save(Hotel hotel);

    public List<Hotel> getAll();

    public Hotel getById(int id);

    public List<Hotel> getAllHotelsByCityId(int cityId);

    public List<Hotel> getAllHotelsByOwnerId(int ownerId);

    public List<Hotel> searchHotels(Integer countryId, Integer cityId, Integer starRating, String hotelName);
}
