package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.City;
import com.matrokhin.rest.hotel_management.json.request.CityRequest;
import com.matrokhin.rest.hotel_management.json.response.CityResponse;
import com.matrokhin.rest.hotel_management.service.CityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/city")
public class CityController {

    @Autowired
    private CityService cityService;

    @PostMapping("/")
    public CityResponse create(@RequestBody CityRequest cityRequest) {
        return new CityResponse(cityService.create(cityRequest));
    }

    @GetMapping("/{id}")
    public CityResponse getById(@PathVariable("id") int id) {
        return new CityResponse(cityService.getById(id));
    }

    @GetMapping("/country/{countryId}")
    public List<CityResponse> getAllCitiesByCountryId(@PathVariable("countryId") int countryId) {
        List<City> cities = cityService.getAllCitiesByCountryId(countryId);
        return cities.stream().map(CityResponse::new).collect(Collectors.toList());
    }
}
