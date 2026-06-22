package com.qbank.service;

import com.qbank.domain.Statement;
import com.qbank.domain.StatementRequest;
import com.qbank.domain.Transaction;
import com.qbank.repository.StatementRepository;
import com.qbank.repository.StatementRequestRepository;
import com.qbank.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.quartz.Job;
import org.quartz.JobExecutionContext;
import org.quartz.JobExecutionException;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class StatementGenerationJob implements Job {

    private final StatementRequestRepository statementRequestRepository;
    private final StatementRepository statementRepository;
    private final TransactionRepository transactionRepository;
    private final MinioService minioService;

    @Override
    public void execute(JobExecutionContext context) throws JobExecutionException {
        String requestIdStr = context.getJobDetail().getJobDataMap().getString("requestId");
        UUID requestId = UUID.fromString(requestIdStr);

        StatementRequest request = statementRequestRepository.findById(requestId)
            .orElseThrow(() -> new JobExecutionException("StatementRequest not found: " + requestId));

        try {
            request.setStatus("processing");
            statementRequestRepository.save(request);

            // Fetch transactions for the period
            Instant from = request.getPeriodStart().atStartOfDay(ZoneOffset.UTC).toInstant();
            Instant to = request.getPeriodEnd().plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
            List<Transaction> transactions = transactionRepository
                .findByCurrencyAccountIdAndCreatedAtBetween(
                    request.getCurrencyAccountId(),
                    from,
                    to
                );

            // Generate simple CSV-based PDF placeholder
            byte[] pdfBytes = generateSimplePdf(request, transactions);
            String objectKey = "statements/" + request.getClientId() + "/" + requestId + ".pdf";
            minioService.uploadBytes(objectKey, pdfBytes, "application/pdf");

            // Save Statement record
            Statement statement = Statement.builder()
                .clientId(request.getClientId())
                .currencyAccountId(request.getCurrencyAccountId())
                .periodStart(request.getPeriodStart())
                .periodEnd(request.getPeriodEnd())
                .pdfRef(objectKey)
                .build();
            statementRepository.save(statement);

            request.setStatus("completed");
            request.setPdfRef(objectKey);
            statementRequestRepository.save(request);

            log.info("Statement generated for request {}", requestId);
        } catch (Exception e) {
            log.error("Statement generation failed for request {}", requestId, e);
            request.setStatus("failed");
            statementRequestRepository.save(request);
            throw new JobExecutionException(e);
        }
    }

    private byte[] generateSimplePdf(StatementRequest request, List<Transaction> transactions) {
        // Minimal text-based PDF for demonstration
        StringBuilder sb = new StringBuilder();
        sb.append("STATEMENT\n");
        sb.append("Period: ").append(request.getPeriodStart()).append(" to ").append(request.getPeriodEnd()).append("\n");
        sb.append("Account: ").append(request.getCurrencyAccountId()).append("\n\n");
        sb.append("Transactions:\n");
        for (Transaction t : transactions) {
            sb.append(t.getCreatedAt()).append(" | ")
              .append(t.getType()).append(" | ")
              .append(t.getAmount()).append(" ").append(t.getCurrency()).append("\n");
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }
}
