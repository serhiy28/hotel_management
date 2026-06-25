package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.Hotel;
import com.matrokhin.rest.hotel_management.json.request.HotelRequest;
import com.matrokhin.rest.hotel_management.json.response.HotelSearchResponse;

import java.util.List;

public interface HotelService {

    public Hotel save(HotelRequest hotel);

    public List<Hotel> getAll();

    public Hotel getById(int id);

    public Hotel assignOwner(int hotelId, int ownerId);

    public List<Hotel> getAllHotelsByCityId(int cityId);

    public List<Hotel> getAllHotelsByOwnerId(int ownerId);

    public List<HotelSearchResponse> searchHotels(
            Integer countryId,
            Integer cityId,
            Integer starRating,
            String hotelName
    );

}
