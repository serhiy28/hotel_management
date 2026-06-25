package com.matrokhin.rest.hotel_management.json.response;

import com.matrokhin.rest.hotel_management.entity.Room;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RoomResponse {

    private int id;

    private String room_number;

    private String room_type;

    private double price_per_night;

    private int capacity;

    private boolean is_available;

    private int hotelId;

    public RoomResponse(Room room) {
        this.id = room.getId();
        this.room_number = room.getRoom_number();
        this.room_type = room.getRoom_type();
        this.price_per_night = room.getPrice_per_night();
        this.capacity = room.getCapacity();
        this.is_available = room.isIs_available();
        if (room.getHotel() != null) {
            this.hotelId = room.getHotel().getId();
        }

    }
}
