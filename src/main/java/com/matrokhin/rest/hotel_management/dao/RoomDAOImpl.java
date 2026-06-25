package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Room;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public class RoomDAOImpl implements RoomDAO{

    @Autowired
    private EntityManager entityManager;

    @Override
    public List<Room> getAll() {
        Query query = entityManager.createQuery("from Room");
        List<Room> rooms = query.getResultList();
        return rooms;
    }

    @Override
    public Room save(Room room) {
        Room newRoom = entityManager.merge(room);
        room.setId(newRoom.getId());
        return room;
    }



    @Override
    public Room getById(int id) {
        Room room = entityManager.find(Room.class, id);
        return room;
    }

    @Override
    public List<Room> getAllRoomsByHotelId(int hotelId) {
        Query query = entityManager.createQuery("from Room where hotel.id =: hotelId");
        query.setParameter("hotelId", hotelId);
        List<Room> rooms = query.getResultList();
        return rooms;
    }

    @Override
    public boolean existsByHotelIdAndRoomNumber(int hotelId, String roomNumber) {
        Long count = entityManager.createQuery(
                        """
                        select count(r)
                        from Room r
                        where r.hotel.id = :hotelId
                          and r.room_number = :roomNumber
                        """,
                        Long.class
                )
                .setParameter("hotelId", hotelId)
                .setParameter("roomNumber", roomNumber)
                .getSingleResult();
        return count != null && count > 0;
    }

    @Override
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
        Query query = entityManager.createQuery("""
                from Room r
                where r.is_available = true
                  and (:hotelId is null or r.hotel.id = :hotelId)
                  and (:cityId is null or r.hotel.city.id = :cityId)
                  and (:roomType is null or lower(r.room_type) like lower(concat('%', :roomType, '%')))
                  and (:capacity is null or r.capacity >= :capacity)
                  and (:minPrice is null or r.price_per_night >= :minPrice)
                  and (:maxPrice is null or r.price_per_night <= :maxPrice)
                  and (
                      :checkInDate is null or :checkOutDate is null or not exists (
                      select 1
                      from Booking b
                      where b.room.id = r.id
                        and b.status <> :cancelledStatus
                        and b.checkInDate < :checkOutDate
                        and b.checkOutDate > :checkInDate
                  )
                  )
                """);
        query.setParameter("hotelId", hotelId);
        query.setParameter("cityId", cityId);
        query.setParameter("roomType", roomType);
        query.setParameter("capacity", capacity);
        query.setParameter("minPrice", minPrice);
        query.setParameter("maxPrice", maxPrice);
        query.setParameter("cancelledStatus", com.matrokhin.rest.hotel_management.entity.Status.CANCELLED);
        query.setParameter("checkInDate", checkInDate);
        query.setParameter("checkOutDate", checkOutDate);
        return query.getResultList();
    }
}
