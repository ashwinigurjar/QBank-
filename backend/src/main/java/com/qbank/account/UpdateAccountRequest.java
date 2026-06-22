package com.qbank.account;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateAccountRequest {

    @Size(max = 200)
    private String name;
}
