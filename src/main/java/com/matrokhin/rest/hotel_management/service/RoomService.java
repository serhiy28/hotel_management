package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.Room;
import com.matrokhin.rest.hotel_management.json.request.RoomRequest;

import java.time.LocalDate;
import java.util.List;

public interface RoomService {

    public Room save(RoomRequest roomRequest);

    public List<Room> getAll();

    public Room getById(int id);

    public Room update(RoomRequest roomRequest, int id);

    public List<Room> getAllRoomsByHotelId(int hotelId);

    public List<Room> searchAvailableRooms(
            Integer hotelId,
            Integer cityId,
            Integer capacity,
            String roomType,
            Double minPrice,
            Double maxPrice,
            LocalDate checkInDate,
            LocalDate checkOutDate
    );
}
