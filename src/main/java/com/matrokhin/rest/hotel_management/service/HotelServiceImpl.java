package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.CityDAO;
import com.matrokhin.rest.hotel_management.dao.HotelDAO;
import com.matrokhin.rest.hotel_management.dao.RoomDAO;
import com.matrokhin.rest.hotel_management.dao.UserDAO;
import com.matrokhin.rest.hotel_management.entity.Hotel;
import com.matrokhin.rest.hotel_management.entity.Room;
import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.json.request.HotelRequest;
import com.matrokhin.rest.hotel_management.json.response.HotelSearchResponse;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class HotelServiceImpl implements HotelService{
    @Autowired
    private HotelDAO hotelDAO;

    @Autowired
    private CityDAO cityDAO;

    @Autowired
    private UserDAO userDAO;

    @Autowired
    private RoomDAO roomDAO;

    @Autowired
    private CurrentUserService currentUserService;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private GoogleMapsGeocodingService googleMapsGeocodingService;

    @Override
    @Transactional
    public Hotel save(HotelRequest hotel) {
        Hotel mappedHotel = mapHotelRequestToHotel(hotel, null);
        googleMapsGeocodingService.enrichHotelLocation(mappedHotel);
        Hotel savedHotel = hotelDAO.save(mappedHotel);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "HOTEL_CREATED",
                "Hotel",
                savedHotel.getId(),
                "Hotel created: " + savedHotel.getHotel_name()
        );
        return savedHotel;
    }

    @Override
    @Transactional
    public List<Hotel> getAll() {
        return enrichHotelsWithLocation(hotelDAO.getAll());
    }

    @Override
    @Transactional
    public Hotel getById(int id) {
        Hotel hotel = hotelDAO.getById(id);
        if (hotel != null && googleMapsGeocodingService.enrichHotelLocation(hotel)) {
            hotel = hotelDAO.save(hotel);
        }
        return hotel;
    }

    @Override
    @Transactional
    public Hotel assignOwner(int hotelId, int ownerId) {
        User currentUser = currentUserService.getCurrentUser();
        if (!currentUserService.isAdmin(currentUser)) {
            throw new ResponseStatusException(FORBIDDEN, "Only admin can reassign hotel managers");
        }

        Hotel hotel = hotelDAO.getById(hotelId);
        if (hotel == null) {
            throw new ResponseStatusException(NOT_FOUND, "Hotel not found");
        }

        User newOwner = resolveHotelOwnerById(ownerId);
        hotel.setOwner(newOwner);
        Hotel savedHotel = hotelDAO.save(hotel);
        auditLogService.logAction(
                currentUser,
                "HOTEL_MANAGER_REASSIGNED",
                "Hotel",
                savedHotel.getId(),
                "Hotel manager changed to user ID " + newOwner.getId() + " for hotel " + savedHotel.getHotel_name()
        );
        return savedHotel;
    }

    @Override
    @Transactional
    public List<Hotel> getAllHotelsByCityId(int cityId) {
        return enrichHotelsWithLocation(hotelDAO.getAllHotelsByCityId(cityId));
    }

    @Override
    @Transactional
    public List<Hotel> getAllHotelsByOwnerId(int ownerId) {
        currentUserService.requireSameUserOrAdmin(ownerId);
        return enrichHotelsWithLocation(hotelDAO.getAllHotelsByOwnerId(ownerId));
    }

    @Override
    @Transactional
    public List<HotelSearchResponse> searchHotels(
            Integer countryId,
            Integer cityId,
            Integer starRating,
            String hotelName
    ) {
        List<Hotel> hotels = hotelDAO.searchHotels(
                countryId,
                cityId,
                starRating,
                hotelName != null && !hotelName.isBlank() ? hotelName.trim() : null
        );
        hotels = enrichHotelsWithLocation(hotels);

        return hotels.stream()
                .map(this::buildHotelSearchResponse)
                .toList();
    }

    private List<Hotel> enrichHotelsWithLocation(List<Hotel> hotels) {
        for (Hotel hotel : hotels) {
            if (googleMapsGeocodingService.enrichHotelLocation(hotel)) {
                hotelDAO.save(hotel);
            }
        }
        return hotels;
    }


    private Hotel mapHotelRequestToHotel(HotelRequest hotelRequest, Hotel hotel) {
        if (hotel == null) {
            hotel = new Hotel();
        }
        hotel.setHotel_name(hotelRequest.getHotel_name());
        hotel.setAddress(hotelRequest.getAddress());
        hotel.setStar_rating(hotelRequest.getStars_rating());
        var city = cityDAO.getById(hotelRequest.getCityId());
        if (city == null) {
            throw new ResponseStatusException(NOT_FOUND, "City not found");
        }
        hotel.setCity(city);
        hotel.setOwner(resolveHotelOwner(hotelRequest));

        return hotel;
    }

    private User resolveHotelOwner(HotelRequest hotelRequest) {
        User currentUser = currentUserService.getCurrentUser();
        if (!currentUserService.isAdmin(currentUser)) {
            throw new ResponseStatusException(FORBIDDEN, "Only admin can create hotels");
        }

        if (hotelRequest.getOwnerId() == null || hotelRequest.getOwnerId() <= 0) {
            throw new ResponseStatusException(BAD_REQUEST, "Admin must specify ownerId for a hotel");
        }
        return resolveHotelOwnerById(hotelRequest.getOwnerId());
    }

    private User resolveHotelOwnerById(Integer ownerId) {
        User owner = userDAO.getById(ownerId);
        if (owner == null) {
            throw new ResponseStatusException(NOT_FOUND, "Owner not found");
        }
        if (owner.getRole() != com.matrokhin.rest.hotel_management.entity.Role.HOTEL_OWNER) {
            throw new ResponseStatusException(BAD_REQUEST, "Hotel owner must have HOTEL_OWNER role");
        }
        if (owner.isBlocked()) {
            throw new ResponseStatusException(BAD_REQUEST, "Blocked user cannot be assigned as hotel manager");
        }
        return owner;
    }

    private HotelSearchResponse buildHotelSearchResponse(Hotel hotel) {
        List<Room> hotelRooms = roomDAO.getAllRoomsByHotelId(hotel.getId());
        List<Room> availableRooms = hotelRooms.stream()
                .filter(Room::isIs_available)
                .toList();

        HotelSearchResponse response = new HotelSearchResponse();
        response.setId(hotel.getId());
        response.setHotel_name(hotel.getHotel_name());
        response.setAddress(hotel.getAddress());
        response.setStars_rating(hotel.getStar_rating());
        response.setCityId(hotel.getCity().getId());
        response.setOwnerId(hotel.getOwner() != null ? hotel.getOwner().getId() : null);
        response.setTotalRooms(hotelRooms.size());
        response.setAvailableRooms(availableRooms.size());
        response.setMinAvailablePrice(
                availableRooms.stream()
                        .map(Room::getPrice_per_night)
                        .min(Double::compareTo)
                        .orElse(null)
        );
        return response;
    }
}
