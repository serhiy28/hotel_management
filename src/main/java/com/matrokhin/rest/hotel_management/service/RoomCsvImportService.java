package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.HotelDAO;
import com.matrokhin.rest.hotel_management.dao.RoomDAO;
import com.matrokhin.rest.hotel_management.entity.Hotel;
import com.matrokhin.rest.hotel_management.entity.Room;
import com.matrokhin.rest.hotel_management.json.response.RoomFileImportResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

@Service
public class RoomCsvImportService {

    private final HotelDAO hotelDAO;
    private final RoomDAO roomDAO;
    private final String resourcePath;

    public RoomCsvImportService(
            HotelDAO hotelDAO,
            RoomDAO roomDAO,
            @Value("${app.bulk-room-import.resource:db/import/rooms_bulk_1000.csv}") String resourcePath
    ) {
        this.hotelDAO = hotelDAO;
        this.roomDAO = roomDAO;
        this.resourcePath = resourcePath;
    }

    @Transactional
    public RoomFileImportResponse importBundledRooms() {
        ClassPathResource resource = new ClassPathResource(resourcePath);
        if (!resource.exists()) {
            throw new IllegalStateException("Import file was not found: " + resourcePath);
        }

        Map<String, Hotel> hotelsByName = hotelDAO.getAll().stream()
                .collect(LinkedHashMap::new,
                        (map, hotel) -> map.put(normalizeHotelName(hotel.getHotel_name()), hotel),
                        LinkedHashMap::putAll);

        int totalRecords = 0;
        int importedRecords = 0;
        int duplicateRecords = 0;
        int missingHotelRecords = 0;
        int invalidRecords = 0;

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            boolean headerSkipped = false;

            while ((line = reader.readLine()) != null) {
                if (!headerSkipped) {
                    headerSkipped = true;
                    continue;
                }
                if (line.isBlank()) {
                    continue;
                }

                totalRecords++;
                String[] parts = line.split(",", -1);
                if (parts.length != 6) {
                    invalidRecords++;
                    continue;
                }

                String hotelName = parts[0].trim();
                String roomNumber = parts[1].trim();
                String roomType = parts[2].trim();
                String priceText = parts[3].trim();
                String capacityText = parts[4].trim();
                String availabilityText = parts[5].trim();

                Hotel hotel = hotelsByName.get(normalizeHotelName(hotelName));
                if (hotel == null) {
                    missingHotelRecords++;
                    continue;
                }

                if (roomNumber.isBlank() || roomDAO.existsByHotelIdAndRoomNumber(hotel.getId(), roomNumber)) {
                    duplicateRecords++;
                    continue;
                }

                try {
                    double pricePerNight = Double.parseDouble(priceText);
                    int capacity = Integer.parseInt(capacityText);
                    boolean isAvailable = Boolean.parseBoolean(availabilityText);

                    Room room = new Room();
                    room.setHotel(hotel);
                    room.setRoom_number(roomNumber);
                    room.setRoom_type(roomType);
                    room.setPrice_per_night(pricePerNight);
                    room.setCapacity(capacity);
                    room.setIs_available(isAvailable);
                    roomDAO.save(room);
                    importedRecords++;
                } catch (NumberFormatException exception) {
                    invalidRecords++;
                }
            }
        } catch (IOException exception) {
            throw new IllegalStateException("Failed to read import file: " + resourcePath, exception);
        }

        return new RoomFileImportResponse(
                resourcePath,
                totalRecords,
                importedRecords,
                duplicateRecords,
                missingHotelRecords,
                invalidRecords
        );
    }

    private String normalizeHotelName(String hotelName) {
        return hotelName == null ? "" : hotelName.trim().toLowerCase(Locale.ROOT);
    }
}
