export const DEMO_FINANCING_CONFIG = {
  financingAmount: 100_000,
  tenorMonths: 60,
  fees: 0,
  alinma: {
    estimatedAnnualProfitRate: 5.25,
    postFinanceDbrThreshold: 0.3333,
  },
  partner: {
    estimatedAnnualProfitRate: 9.75,
    postFinanceDbrThreshold: 0.45,
  },
} as const;

export type CustomerFinancialValues = {
  monthlySalary: number;
  currentMonthlyObligations: number;
};

export type FinancialInputs = CustomerFinancialValues & {
  financingAmount: number;
  tenorMonths: number;
  estimatedAnnualProfitRate: number;
  fees: number;
};

export type CalculatedFinancingOffer = {
  financingAmount: number;
  tenorMonths: number;
  estimatedAnnualProfitRate: number;
  monthlyInstallment: number;
  fees: number;
  estimatedTotalRepayment: number;
  estimatedTotalProfit: number;
  currentDbr: number;
  postFinanceDbr: number;
};

export type AlinmaDecision = "ALINMA_APPROVED" | "ALINMA_REJECTED";
export type PartnerDecision = "PARTNER_ELIGIBLE" | "RESPONSIBLE_REJECTION";

export type FinancialEvaluation<Decision> = {
  decision: Decision;
  offer: CalculatedFinancingOffer;
};

export function validateFinancialInputs(input: FinancialInputs): string[] {
  const errors: string[] = [];

  if (!Number.isFinite(input.monthlySalary) || input.monthlySalary <= 0) {
    errors.push("monthlySalary must be finite and greater than zero");
  }
  if (!Number.isFinite(input.currentMonthlyObligations) || input.currentMonthlyObligations < 0) {
    errors.push("currentMonthlyObligations must be finite and non-negative");
  }
  if (!Number.isFinite(input.financingAmount) || input.financingAmount <= 0) {
    errors.push("financingAmount must be finite and greater than zero");
  }
  if (!Number.isInteger(input.tenorMonths) || input.tenorMonths <= 0) {
    errors.push("tenorMonths must be a positive integer");
  }
  if (!Number.isFinite(input.estimatedAnnualProfitRate) || input.estimatedAnnualProfitRate < 0) {
    errors.push("estimatedAnnualProfitRate must be finite and non-negative");
  }
  if (!Number.isFinite(input.fees) || input.fees < 0) {
    errors.push("fees must be finite and non-negative");
  }

  return errors;
}

export function calculateMonthlyInstallment(
  financingAmount: number,
  estimatedAnnualProfitRate: number,
  tenorMonths: number,
): number {
  if (!Number.isFinite(financingAmount) || financingAmount <= 0) {
    throw new RangeError("financingAmount must be finite and greater than zero");
  }
  if (!Number.isFinite(estimatedAnnualProfitRate) || estimatedAnnualProfitRate < 0) {
    throw new RangeError("estimatedAnnualProfitRate must be finite and non-negative");
  }
  if (!Number.isInteger(tenorMonths) || tenorMonths <= 0) {
    throw new RangeError("tenorMonths must be a positive integer");
  }

  let monthlyInstallment: number;
  if (estimatedAnnualProfitRate === 0) {
    monthlyInstallment = financingAmount / tenorMonths;
  } else {
    const monthlyProfitRate = estimatedAnnualProfitRate / 100 / 12;
    const growthFactor = (1 + monthlyProfitRate) ** tenorMonths;
    monthlyInstallment = (financingAmount * monthlyProfitRate * growthFactor) / (growthFactor - 1);
  }

  if (!Number.isFinite(monthlyInstallment) || monthlyInstallment <= 0) {
    throw new RangeError("financial inputs produced an invalid installment");
  }

  return monthlyInstallment;
}

export function calculateFinancingOffer(input: FinancialInputs): CalculatedFinancingOffer {
  const validationErrors = validateFinancialInputs(input);
  if (validationErrors.length > 0) {
    throw new RangeError(validationErrors.join("; "));
  }

  const monthlyInstallment = calculateMonthlyInstallment(
    input.financingAmount,
    input.estimatedAnnualProfitRate,
    input.tenorMonths,
  );
  const currentDbr = input.currentMonthlyObligations / input.monthlySalary;
  const postFinanceDbr =
    (input.currentMonthlyObligations + monthlyInstallment) / input.monthlySalary;
  const estimatedTotalRepayment = monthlyInstallment * input.tenorMonths + input.fees;
  const estimatedTotalProfit = estimatedTotalRepayment - input.financingAmount;

  if (
    !Number.isFinite(currentDbr) ||
    currentDbr < 0 ||
    !Number.isFinite(postFinanceDbr) ||
    postFinanceDbr < 0 ||
    !Number.isFinite(estimatedTotalRepayment) ||
    estimatedTotalRepayment <= 0 ||
    !Number.isFinite(estimatedTotalProfit) ||
    estimatedTotalProfit < 0
  ) {
    throw new RangeError("financial inputs produced invalid offer values");
  }

  return {
    financingAmount: input.financingAmount,
    tenorMonths: input.tenorMonths,
    estimatedAnnualProfitRate: input.estimatedAnnualProfitRate,
    monthlyInstallment,
    fees: input.fees,
    estimatedTotalRepayment,
    estimatedTotalProfit,
    currentDbr,
    postFinanceDbr,
  };
}

function createDemoInputs(
  values: CustomerFinancialValues,
  estimatedAnnualProfitRate: number,
): FinancialInputs {
  return {
    ...values,
    financingAmount: DEMO_FINANCING_CONFIG.financingAmount,
    tenorMonths: DEMO_FINANCING_CONFIG.tenorMonths,
    estimatedAnnualProfitRate,
    fees: DEMO_FINANCING_CONFIG.fees,
  };
}

export function evaluateAlinma(
  values: CustomerFinancialValues,
): FinancialEvaluation<AlinmaDecision> {
  const offer = calculateFinancingOffer(
    createDemoInputs(values, DEMO_FINANCING_CONFIG.alinma.estimatedAnnualProfitRate),
  );

  return {
    offer,
    decision:
      offer.postFinanceDbr <= DEMO_FINANCING_CONFIG.alinma.postFinanceDbrThreshold
        ? "ALINMA_APPROVED"
        : "ALINMA_REJECTED",
  };
}

export function evaluatePartner(
  values: CustomerFinancialValues,
): FinancialEvaluation<PartnerDecision> {
  const offer = calculateFinancingOffer(
    createDemoInputs(values, DEMO_FINANCING_CONFIG.partner.estimatedAnnualProfitRate),
  );

  return {
    offer,
    decision:
      offer.postFinanceDbr <= DEMO_FINANCING_CONFIG.partner.postFinanceDbrThreshold
        ? "PARTNER_ELIGIBLE"
        : "RESPONSIBLE_REJECTION",
  };
}
