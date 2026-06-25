package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Room;

import java.time.LocalDate;
import java.util.List;

public interface RoomDAO {

    public Room save(Room room);

    public List<Room> getAll();

    public Room getById(int id);

    public List<Room> getAllRoomsByHotelId(int hotelId);

    public boolean existsByHotelIdAndRoomNumber(int hotelId, String roomNumber);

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
