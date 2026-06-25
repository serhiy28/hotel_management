package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.Room;
import com.matrokhin.rest.hotel_management.json.request.RoomRequest;
import com.matrokhin.rest.hotel_management.json.response.RoomFileImportResponse;
import com.matrokhin.rest.hotel_management.json.response.RoomResponse;
import com.matrokhin.rest.hotel_management.service.RoomCsvImportService;
import com.matrokhin.rest.hotel_management.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/room")
public class RoomController {

    @Autowired
    private RoomService roomService;

    @Autowired
    private RoomCsvImportService roomCsvImportService;

    @PostMapping("/")
    public RoomResponse save(@RequestBody RoomRequest roomRequest) {
        return new RoomResponse(roomService.save(roomRequest));
    }

    @PostMapping("/import/file")
    public RoomFileImportResponse importRoomsFromFile() {
        return roomCsvImportService.importBundledRooms();
    }

    @GetMapping("/")
    public List<RoomResponse> getAll() {
        List<Room> rooms = roomService.getAll();
        return rooms.stream().map(RoomResponse::new).collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public RoomResponse getById(@PathVariable("id") int id) {
        return new RoomResponse(roomService.getById(id));
    }

    @PutMapping("/{id}")
    public RoomResponse update(@RequestBody RoomRequest roomRequest, @PathVariable("id") int id) {
        return new RoomResponse(roomService.update(roomRequest, id));
    }

    @GetMapping("/hotel/{hotelId}")
    public List<RoomResponse> getAllRoomsByHotelId(@PathVariable("hotelId") int hotelId) {
        List<Room> rooms = roomService.getAllRoomsByHotelId(hotelId);
        return rooms.stream().map(RoomResponse::new).collect(Collectors.toList());
    }

    @GetMapping("/search")
    public List<RoomResponse> searchAvailableRooms(
            @RequestParam(value = "hotelId", required = false) Integer hotelId,
            @RequestParam(value = "cityId", required = false) Integer cityId,
            @RequestParam(value = "capacity", required = false) Integer capacity,
            @RequestParam(value = "roomType", required = false) String roomType,
            @RequestParam(value = "minPrice", required = false) Double minPrice,
            @RequestParam(value = "maxPrice", required = false) Double maxPrice,
            @RequestParam(value = "checkInDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkInDate,
            @RequestParam(value = "checkOutDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOutDate
    ) {
        List<Room> rooms = roomService.searchAvailableRooms(hotelId, cityId, capacity, roomType, minPrice, maxPrice, checkInDate, checkOutDate);
        return rooms.stream().map(RoomResponse::new).collect(Collectors.toList());
    }
}
