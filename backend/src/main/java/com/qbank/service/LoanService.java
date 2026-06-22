package com.qbank.service;

import com.qbank.domain.CurrencyAccount;
import com.qbank.domain.Loan;
import com.qbank.domain.LoanRepayment;
import com.qbank.dto.loan.LoanApplicationRequest;
import com.qbank.dto.loan.LoanRepaymentRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.CurrencyAccountRepository;
import com.qbank.repository.LoanRepaymentRepository;
import com.qbank.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LoanService {

    private final LoanRepository loanRepository;
    private final LoanRepaymentRepository repaymentRepository;
    private final CurrencyAccountRepository currencyAccountRepository;
    private final NotificationService notificationService;

    // Default annual interest rate by loan type
    private static final Map<String, BigDecimal> INTEREST_RATES = Map.of(
        "personal", new BigDecimal("0.1200"),
        "mortgage", new BigDecimal("0.0650"),
        "auto", new BigDecimal("0.0899"),
        "business", new BigDecimal("0.1050")
    );

    public List<Loan> getLoans(UUID clientId) {
        return loanRepository.findByClientId(clientId);
    }

    @Transactional
    public Loan applyForLoan(LoanApplicationRequest request, UUID clientId) {
        BigDecimal annualRate = INTEREST_RATES.getOrDefault(
            request.getLoanType(), new BigDecimal("0.1200"));

        BigDecimal monthlyRate = annualRate.divide(BigDecimal.valueOf(12), 10, RoundingMode.HALF_UP);
        int n = request.getTermMonths();

        // Monthly payment = P * r * (1+r)^n / ((1+r)^n - 1)
        BigDecimal onePlusR = BigDecimal.ONE.add(monthlyRate);
        BigDecimal pow = onePlusR.pow(n, MathContext.DECIMAL128);
        BigDecimal numerator = request.getAmount().multiply(monthlyRate).multiply(pow);
        BigDecimal denominator = pow.subtract(BigDecimal.ONE);
        BigDecimal monthlyPayment = numerator.divide(denominator, 2, RoundingMode.HALF_UP);

        Loan loan = Loan.builder()
            .clientId(clientId)
            .loanType(request.getLoanType())
            .amount(request.getAmount())
            .currency(request.getCurrency())
            .termMonths(n)
            .interestRate(annualRate)
            .monthlyPayment(monthlyPayment)
            .outstandingBalance(request.getAmount())
            .status("pending")
            .purpose(request.getPurpose())
            .disbursementAccountId(request.getDisbursementAccountId())
            .build();

        loan = loanRepository.save(loan);

        notificationService.createNotification(
            clientId, "loan_submitted", "Loan Application Submitted",
            "Your " + request.getLoanType() + " loan application for " +
                request.getCurrency() + " " + request.getAmount() + " is under review."
        );

        return loan;
    }

    public Loan getLoan(UUID loanId, UUID clientId) {
        return loanRepository.findByIdAndClientId(loanId, clientId)
            .orElseThrow(() -> new QBankException("Loan not found", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public LoanRepayment makeRepayment(UUID loanId, LoanRepaymentRequest request, UUID clientId) {
        Loan loan = getLoan(loanId, clientId);

        if (!"active".equals(loan.getStatus())) {
            throw new QBankException("Loan is not active", HttpStatus.BAD_REQUEST);
        }

        CurrencyAccount ca = currencyAccountRepository
            .findByIdAndClientId(request.getFromCurrencyAccountId(), clientId)
            .orElseThrow(() -> new QBankException("Currency account not found", HttpStatus.NOT_FOUND));

        if (ca.getBalance().compareTo(request.getAmount()) < 0) {
            throw new QBankException("Insufficient funds", HttpStatus.BAD_REQUEST);
        }

        // Calculate principal and interest portions
        BigDecimal monthlyRate = loan.getInterestRate()
            .divide(BigDecimal.valueOf(12), 10, RoundingMode.HALF_UP);
        BigDecimal interestPaid = loan.getOutstandingBalance()
            .multiply(monthlyRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal principalPaid = request.getAmount().subtract(interestPaid)
            .max(BigDecimal.ZERO);

        // Deduct from currency account
        ca.setBalance(ca.getBalance().subtract(request.getAmount()));
        currencyAccountRepository.save(ca);

        // Update loan balance
        BigDecimal newBalance = loan.getOutstandingBalance().subtract(principalPaid);
        if (newBalance.compareTo(BigDecimal.ZERO) <= 0) {
            loan.setOutstandingBalance(BigDecimal.ZERO);
            loan.setStatus("closed");
        } else {
            loan.setOutstandingBalance(newBalance);
            loan.setNextPaymentDate(LocalDate.now().plusMonths(1));
        }
        loanRepository.save(loan);

        LoanRepayment repayment = LoanRepayment.builder()
            .loanId(loanId)
            .clientId(clientId)
            .amount(request.getAmount())
            .principalPaid(principalPaid)
            .interestPaid(interestPaid)
            .status("completed")
            .fromCurrencyAccountId(request.getFromCurrencyAccountId())
            .build();

        return repaymentRepository.save(repayment);
    }

    public List<LoanRepayment> getRepayments(UUID loanId, UUID clientId) {
        getLoan(loanId, clientId); // validates ownership
        return repaymentRepository.findByLoanId(loanId);
    }

    public Map<String, Object> getRepaymentSchedule(UUID loanId, UUID clientId) {
        Loan loan = getLoan(loanId, clientId);

        BigDecimal monthlyRate = loan.getInterestRate()
            .divide(BigDecimal.valueOf(12), 10, RoundingMode.HALF_UP);
        BigDecimal balance = loan.getOutstandingBalance();

        List<Map<String, Object>> schedule = new ArrayList<>();
        LocalDate paymentDate = loan.getNextPaymentDate() != null ?
            loan.getNextPaymentDate() : LocalDate.now().plusMonths(1);

        for (int i = 1; i <= loan.getTermMonths() && balance.compareTo(BigDecimal.ZERO) > 0; i++) {
            BigDecimal interest = balance.multiply(monthlyRate).setScale(2, RoundingMode.HALF_UP);
            BigDecimal principal = loan.getMonthlyPayment().subtract(interest);
            if (principal.compareTo(balance) > 0) principal = balance;
            balance = balance.subtract(principal).max(BigDecimal.ZERO);

            schedule.add(Map.of(
                "paymentNumber", i,
                "dueDate", paymentDate,
                "payment", loan.getMonthlyPayment(),
                "principal", principal,
                "interest", interest,
                "remainingBalance", balance
            ));
            paymentDate = paymentDate.plusMonths(1);
        }

        return Map.of(
            "loanId", loanId,
            "monthlyPayment", loan.getMonthlyPayment(),
            "totalPayments", schedule.size(),
            "schedule", schedule
        );
    }
}
