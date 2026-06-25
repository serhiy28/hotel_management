package com.matrokhin.rest.hotel_management.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;

import java.util.List;

@Entity
@Table(name = "rooms")
public class Room {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        @Column(name = "room_id")
        private int id;

        @Column(name = "room_number")
        private String room_number;

        @Column(name = "room_type")
        private String room_type;

        @Column(name = "price_per_night")
        private double price_per_night;

        @Column(name = "capacity")
        private int capacity;

        @Column(name = "is_available")
        private boolean is_available;

        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "hotel_id", referencedColumnName = "hotel_id")
        @JsonBackReference("hotel-rooms")
        private Hotel hotel;

        @OneToMany(mappedBy = "room", fetch = FetchType.LAZY)
        @JsonManagedReference("room-bookings")
        private List<Booking> bookings;

        public Room() {
        }

        public Room(String room_number, String room_type, double price_per_night, int capacity, boolean is_available, Hotel hotel, List<Booking> bookings) {
                this.room_number = room_number;
                this.room_type = room_type;
                this.price_per_night = price_per_night;
                this.capacity = capacity;
                this.is_available = is_available;
                this.hotel = hotel;
                this.bookings = bookings;
        }

        public int getId() {
                return id;
        }

        public void setId(int id) {
                this.id = id;
        }

        public String getRoom_number() {
                return room_number;
        }

        public void setRoom_number(String room_number) {
                this.room_number = room_number;
        }

        public String getRoom_type() {
                return room_type;
        }

        public void setRoom_type(String room_type) {
                this.room_type = room_type;
        }

        public double getPrice_per_night() {
                return price_per_night;
        }

        public void setPrice_per_night(double price_per_night) {
                this.price_per_night = price_per_night;
        }

        public int getCapacity() {
                return capacity;
        }

        public void setCapacity(int capacity) {
                this.capacity = capacity;
        }

        public boolean isIs_available() {
                return is_available;
        }

        public void setIs_available(boolean is_available) {
                this.is_available = is_available;
        }

        public Hotel getHotel() {
                return hotel;
        }

        public void setHotel(Hotel hotel) {
                this.hotel = hotel;
        }

        public List<Booking> getBookings() {
                return bookings;
        }

        public void setBookings(List<Booking> bookings) {
                this.bookings = bookings;
        }
}

