package com.matrokhin.rest.hotel_management.configuration;

import com.matrokhin.rest.hotel_management.json.response.RoomFileImportResponse;
import com.matrokhin.rest.hotel_management.service.RoomCsvImportService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class BulkRoomCsvImportRunner implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(BulkRoomCsvImportRunner.class);

    private final RoomCsvImportService roomCsvImportService;
    private final boolean importEnabled;

    public BulkRoomCsvImportRunner(
            RoomCsvImportService roomCsvImportService,
            @Value("${app.bulk-room-import.enabled:true}") boolean importEnabled
    ) {
        this.roomCsvImportService = roomCsvImportService;
        this.importEnabled = importEnabled;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!importEnabled) {
            logger.info("Bulk room CSV import is disabled");
            return;
        }

        RoomFileImportResponse summary = roomCsvImportService.importBundledRooms();
        logger.info(
                "Bulk room import completed from {}: total={}, imported={}, duplicates={}, missingHotels={}, invalid={}",
                summary.getSourceFile(),
                summary.getTotalRecords(),
                summary.getImportedRecords(),
                summary.getDuplicateRecords(),
                summary.getMissingHotelRecords(),
                summary.getInvalidRecords()
        );
    }
}
