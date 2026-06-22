package com.qbank.client;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateClientRequest {

    @Size(max = 200)
    private String name;

    @Size(max = 500)
    private String logoUrl;

    @Size(max = 20)
    private String primaryColor;

    @Size(max = 500)
    private String webhookUrl;
}
