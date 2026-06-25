package com.matrokhin.rest.hotel_management.json.response;


import com.matrokhin.rest.hotel_management.entity.Hotel;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class HotelResponse {

    private int id;
    private String hotel_name;
    private String address;
    private int stars_rating;
    private int cityId;
    private String cityName;
    private String countryName;
    private Integer ownerId;
    private Double latitude;
    private Double longitude;
    private String placeId;
    private String mapEmbedUrl;
    private String mapExternalUrl;
    private String mapJavascriptApiUrl;

    public HotelResponse(Hotel hotel) {
        this.id = hotel.getId();
        this.hotel_name = hotel.getHotel_name();
        this.address = hotel.getAddress();
        this.stars_rating = hotel.getStar_rating();
        this.cityId = hotel.getCity().getId();
        this.cityName = hotel.getCity().getCity_name();
        this.countryName = hotel.getCity().getCountry() != null ? hotel.getCity().getCountry().getCountry_name() : null;
        this.ownerId = hotel.getOwner() != null ? hotel.getOwner().getId() : null;
        this.latitude = hotel.getLatitude();
        this.longitude = hotel.getLongitude();
        this.placeId = hotel.getPlace_id();
    }
}
