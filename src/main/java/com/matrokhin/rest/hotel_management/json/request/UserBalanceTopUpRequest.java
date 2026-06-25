package com.matrokhin.rest.hotel_management.json.request;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class UserBalanceTopUpRequest {

    private BigDecimal amount;
}
