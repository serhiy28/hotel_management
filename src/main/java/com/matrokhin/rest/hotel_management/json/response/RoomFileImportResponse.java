package com.matrokhin.rest.hotel_management.json.response;

public class RoomFileImportResponse {

    private final String sourceFile;
    private final int totalRecords;
    private final int importedRecords;
    private final int duplicateRecords;
    private final int missingHotelRecords;
    private final int invalidRecords;

    public RoomFileImportResponse(
            String sourceFile,
            int totalRecords,
            int importedRecords,
            int duplicateRecords,
            int missingHotelRecords,
            int invalidRecords
    ) {
        this.sourceFile = sourceFile;
        this.totalRecords = totalRecords;
        this.importedRecords = importedRecords;
        this.duplicateRecords = duplicateRecords;
        this.missingHotelRecords = missingHotelRecords;
        this.invalidRecords = invalidRecords;
    }

    public String getSourceFile() {
        return sourceFile;
    }

    public int getTotalRecords() {
        return totalRecords;
    }

    public int getImportedRecords() {
        return importedRecords;
    }

    public int getDuplicateRecords() {
        return duplicateRecords;
    }

    public int getMissingHotelRecords() {
        return missingHotelRecords;
    }

    public int getInvalidRecords() {
        return invalidRecords;
    }
}
