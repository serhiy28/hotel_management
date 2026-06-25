package com.matrokhin.rest.hotel_management.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.matrokhin.rest.hotel_management.entity.Hotel;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.List;

@Service
public class GoogleMapsGeocodingService {

    private static final Logger logger = LoggerFactory.getLogger(GoogleMapsGeocodingService.class);

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Value("${app.google.maps.geocoding-api-key:}")
    private String geocodingApiKey;

    @Value("${app.google.maps.embed-api-key:}")
    private String embedApiKey;

    @Value("${app.google.maps.javascript-api-key:}")
    private String javascriptApiKey;

    public GoogleMapsGeocodingService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newHttpClient();
    }

    public boolean enrichHotelLocation(Hotel hotel) {
        if (hotel == null || hasAnyLocationData(hotel) || isBlank(geocodingApiKey)) {
            return false;
        }

        String addressQuery = buildAddressQuery(hotel);
        if (isBlank(addressQuery)) {
            return false;
        }

        try {
            URI uri = UriComponentsBuilder
                    .fromHttpUrl("https://maps.googleapis.com/maps/api/geocode/json")
                    .queryParam("address", addressQuery)
                    .queryParam("key", geocodingApiKey)
                    .build()
                    .encode()
                    .toUri();

            HttpRequest request = HttpRequest.newBuilder(uri).GET().build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                logger.warn("Google geocoding request failed for hotel {} with status {}", hotel.getId(), response.statusCode());
                return false;
            }

            JsonNode root = objectMapper.readTree(response.body());
            String status = root.path("status").asText();
            if (!"OK".equals(status)) {
                logger.warn("Google geocoding status {} for hotel {}", status, hotel.getId());
                return false;
            }

            JsonNode firstResult = root.path("results").path(0);
            if (firstResult.isMissingNode()) {
                return false;
            }

            JsonNode location = firstResult.path("geometry").path("location");
            if (location.isMissingNode()) {
                return false;
            }

            hotel.setLatitude(location.path("lat").asDouble());
            hotel.setLongitude(location.path("lng").asDouble());
            String placeId = firstResult.path("place_id").asText();
            if (!placeId.isBlank()) {
                hotel.setPlace_id(placeId);
            }
            return true;
        } catch (Exception exception) {
            logger.warn("Unable to enrich hotel {} with Google Maps data: {}", hotel.getId(), exception.getMessage());
            return false;
        }
    }

    public String buildEmbedUrl(Hotel hotel) {
        if (hotel == null || isBlank(embedApiKey)) {
            return null;
        }

        if (!isBlank(hotel.getPlace_id())) {
            return UriComponentsBuilder
                    .fromHttpUrl("https://www.google.com/maps/embed/v1/place")
                    .queryParam("key", embedApiKey)
                    .queryParam("q", "place_id:" + hotel.getPlace_id())
                    .build()
                    .encode()
                    .toUriString();
        }

        String query = buildAddressQuery(hotel);
        if (isBlank(query)) {
            return null;
        }

        return UriComponentsBuilder
                .fromHttpUrl("https://www.google.com/maps/embed/v1/place")
                .queryParam("key", embedApiKey)
                .queryParam("q", query)
                .build()
                .encode()
                .toUriString();
    }

    public String buildExternalUrl(Hotel hotel) {
        if (hotel == null) {
            return null;
        }

        String query = buildAddressQuery(hotel);
        if (isBlank(query)) {
            return null;
        }

        UriComponentsBuilder builder = UriComponentsBuilder
                .fromHttpUrl("https://www.google.com/maps/search/")
                .queryParam("api", 1)
                .queryParam("query", query);

        if (!isBlank(hotel.getPlace_id())) {
            builder.queryParam("query_place_id", hotel.getPlace_id());
        }

        return builder.build().encode().toUriString();
    }

    public String buildJavascriptApiUrl() {
        if (isBlank(javascriptApiKey)) {
            return null;
        }

        return UriComponentsBuilder
                .fromHttpUrl("https://maps.googleapis.com/maps/api/js")
                .queryParam("key", javascriptApiKey)
                .queryParam("v", "weekly")
                .queryParam("libraries", "marker")
                .build()
                .encode()
                .toUriString();
    }

    private boolean hasAnyLocationData(Hotel hotel) {
        return hotel.getLatitude() != null || hotel.getLongitude() != null || !isBlank(hotel.getPlace_id());
    }

    private String buildAddressQuery(Hotel hotel) {
        List<String> parts = new ArrayList<>();
        if (!isBlank(hotel.getHotel_name())) {
            parts.add(hotel.getHotel_name());
        }
        if (!isBlank(hotel.getAddress())) {
            parts.add(hotel.getAddress());
        }
        if (hotel.getCity() != null && !isBlank(hotel.getCity().getCity_name())) {
            parts.add(hotel.getCity().getCity_name());
        }
        if (hotel.getCity() != null && hotel.getCity().getCountry() != null && !isBlank(hotel.getCity().getCountry().getCountry_name())) {
            parts.add(hotel.getCity().getCountry().getCountry_name());
        }
        return String.join(", ", parts);
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
