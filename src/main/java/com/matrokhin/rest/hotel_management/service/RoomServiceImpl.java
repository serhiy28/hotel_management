package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.HotelDAO;
import com.matrokhin.rest.hotel_management.dao.RoomDAO;
import com.matrokhin.rest.hotel_management.entity.Hotel;
import com.matrokhin.rest.hotel_management.entity.Room;
import com.matrokhin.rest.hotel_management.json.request.RoomRequest;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class RoomServiceImpl implements RoomService{
    @Autowired
    private RoomDAO roomDAO;

    @Autowired
    private HotelDAO hotelDAO;

    @Autowired
    private CurrentUserService currentUserService;

    @Autowired
    private AuditLogService auditLogService;

    @Override
    @Transactional
    public Room save(RoomRequest roomRequest) {
        Room savedRoom = roomDAO.save(mapRoomRequestToRoom(roomRequest, null));
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "ROOM_CREATED",
                "Room",
                savedRoom.getId(),
                "Room created for hotel #" + savedRoom.getHotel().getId()
        );
        return savedRoom;
    }

    @Override
    @Transactional
    public List<Room> getAll() {
        return roomDAO.getAll();
    }

    @Override
    @Transactional
    public Room getById(int id) {
        return roomDAO.getById(id);
    }

    @Override
    @Transactional
    public Room update(RoomRequest roomRequest, int id) {
        Room room = roomDAO.save(mapRoomRequestToRoom(roomRequest, getById(id)));
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "ROOM_UPDATED",
                "Room",
                room.getId(),
                "Room updated"
        );
        return room;
    }

    @Override
    @Transactional
    public List<Room> getAllRoomsByHotelId(int hotelId) {
        return roomDAO.getAllRoomsByHotelId(hotelId);
    }

    @Override
    @Transactional
    public List<Room> searchAvailableRooms(
            Integer hotelId,
            Integer cityId,
            Integer capacity,
            String roomType,
            Double minPrice,
            Double maxPrice,
            LocalDate checkInDate,
            LocalDate checkOutDate
    ) {
        return roomDAO.searchAvailableRooms(hotelId, cityId, capacity, roomType, minPrice, maxPrice, checkInDate, checkOutDate);
    }

    private Room mapRoomRequestToRoom(RoomRequest roomRequest, Room room) {
        if (room == null) {
            room = new Room();
        }

        if (roomRequest.getRoom_number() != null) {
            room.setRoom_number(roomRequest.getRoom_number());
        }

        if (roomRequest.getRoom_type() != null) {
            room.setRoom_type(roomRequest.getRoom_type());
        }


        if (roomRequest.getPrice_per_night() != null) {
            room.setPrice_per_night(roomRequest.getPrice_per_night());
        }

        if (roomRequest.getCapacity() != null) {
            room.setCapacity(roomRequest.getCapacity());
        }

        if (roomRequest.getIs_available() != null) { // Lombok для Boolean генерує getIs... або get...
            room.setIs_available(roomRequest.getIs_available());
        }


        if (roomRequest.getHotelId() != null && roomRequest.getHotelId() > 0) {
            Hotel hotel = hotelDAO.getById(roomRequest.getHotelId());
            if (hotel == null) {
                throw new ResponseStatusException(NOT_FOUND, "Hotel not found");
            }
            ensureHotelOwnership(hotel);
            room.setHotel(hotel);
        }

        return room;

    }

    private void ensureHotelOwnership(Hotel hotel) {
        var currentUser = currentUserService.getCurrentUser();
        if (hotel.getOwner().getId() != currentUser.getId()) {
            throw new ResponseStatusException(FORBIDDEN, "You can manage rooms only for the hotel assigned to you");
        }
    }
}
