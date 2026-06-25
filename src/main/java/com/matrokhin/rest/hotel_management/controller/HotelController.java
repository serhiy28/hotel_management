package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.Hotel;
import com.matrokhin.rest.hotel_management.json.request.HotelRequest;
import com.matrokhin.rest.hotel_management.json.response.HotelResponse;
import com.matrokhin.rest.hotel_management.json.response.HotelSearchResponse;
import com.matrokhin.rest.hotel_management.service.GoogleMapsGeocodingService;
import com.matrokhin.rest.hotel_management.service.HotelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/hotel")
public class HotelController {


    @Autowired
    private HotelService hotelService;

    @Autowired
    private GoogleMapsGeocodingService googleMapsGeocodingService;

    @PostMapping("/")
    public HotelResponse save(@RequestBody HotelRequest hotelRequest) {
        return toHotelResponse(hotelService.save(hotelRequest));
    }

    @GetMapping("/")
    public List<HotelResponse> getAll() {
        List<Hotel> hotels = hotelService.getAll();
        return hotels.stream().map(this::toHotelResponse).collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public HotelResponse getById(@PathVariable("id") int id) {
        return toHotelResponse(hotelService.getById(id));
    }

    @PutMapping("/{hotelId}/manager")
    public HotelResponse assignManager(
            @PathVariable("hotelId") int hotelId,
            @RequestParam("ownerId") int ownerId
    ) {
        return toHotelResponse(hotelService.assignOwner(hotelId, ownerId));
    }

    @GetMapping("/city/{cityId}")
    public List<HotelResponse> getAllHotelsByCityId(@PathVariable("cityId") int cityId) {
        List<Hotel> hotels = hotelService.getAllHotelsByCityId(cityId);
        return hotels.stream().map(this::toHotelResponse).collect(Collectors.toList());
    }

    @GetMapping("/owner/{ownerId}")
    public List<HotelResponse> getAllHotelsByOwnerId(@PathVariable("ownerId") int ownerId) {
        List<Hotel> hotels = hotelService.getAllHotelsByOwnerId(ownerId);
        return hotels.stream().map(this::toHotelResponse).collect(Collectors.toList());
    }

    @GetMapping("/search")
    public List<HotelSearchResponse> searchHotels(
            @RequestParam(value = "countryId", required = false) Integer countryId,
            @RequestParam(value = "cityId", required = false) Integer cityId,
            @RequestParam(value = "starRating", required = false) Integer starRating,
            @RequestParam(value = "hotelName", required = false) String hotelName
    ) {
        return hotelService.searchHotels(countryId, cityId, starRating, hotelName);
    }

    private HotelResponse toHotelResponse(Hotel hotel) {
        HotelResponse response = new HotelResponse(hotel);
        response.setMapEmbedUrl(googleMapsGeocodingService.buildEmbedUrl(hotel));
        response.setMapExternalUrl(googleMapsGeocodingService.buildExternalUrl(hotel));
        response.setMapJavascriptApiUrl(googleMapsGeocodingService.buildJavascriptApiUrl());
        return response;
    }
}
