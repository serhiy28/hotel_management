package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.Country;
import com.matrokhin.rest.hotel_management.json.request.CountryRequest;
import com.matrokhin.rest.hotel_management.json.response.CountryResponse;
import com.matrokhin.rest.hotel_management.service.CountryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/country")
public class CountryController {

    @Autowired
    private CountryService countryService;

    @PostMapping("/")
    public CountryResponse create(@RequestBody CountryRequest country) {
        return new CountryResponse(countryService.create(country));
    }

    @GetMapping("/")
    public List<Country> getAll() {
        return countryService.getAll();
    }


}
