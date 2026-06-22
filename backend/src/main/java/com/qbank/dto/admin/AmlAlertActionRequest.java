package com.qbank.dto.admin;

import lombok.Data;

import java.util.UUID;

@Data
public class AmlAlertActionRequest {
    private UUID assigneeId;
    private String note;
    private String reason;
}
