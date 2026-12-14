const clamp = (value, min, max, fallback) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
};

const monthlyPayment = (principal, annualRate, months) => {
  if (principal <= 0 || months <= 0) return 0;
  const rate = annualRate / 100 / 12;
  if (rate === 0) return principal / months;
  return (principal * rate) / (1 - Math.pow(1 + rate, -months));
};

const round = (value) => Math.round(value);

export const calculateInvestment = (payload = {}) => {
  const price = Math.max(0, Number(payload.price) || 0);
  const downPaymentPercent = clamp(payload.downPaymentPercent, 0, 100, 20);
  const interestRate = clamp(payload.interestRate, 0, 40, 15);
  const termYears = clamp(payload.termYears, 1, 30, 15);
  const monthlyRent = Math.max(0, Number(payload.monthlyRent) || 0);
  const occupancyPercent = clamp(payload.occupancyPercent, 0, 100, 90);
  const monthlyExpenses = Math.max(0, Number(payload.monthlyExpenses) || 0);
  const appreciationPercent = clamp(payload.appreciationPercent, -20, 30, 6);
  const rentGrowthPercent = clamp(payload.rentGrowthPercent, -20, 30, 4);

  if (price <= 0) {
    return {
      available: false,
      message: 'Enter a property price to calculate an estimate.',
      disclaimer: 'Investment figures are illustrative estimates, not financial advice or guaranteed returns.',
    };
  }

  const downPayment = price * (downPaymentPercent / 100);
  const loanPrincipal = price - downPayment;
  const months = Math.round(termYears * 12);
  const mortgage = monthlyPayment(loanPrincipal, interestRate, months);
  const effectiveRent = monthlyRent * (occupancyPercent / 100);
  const monthlyCashFlow = effectiveRent - mortgage - monthlyExpenses;
  const annualCashFlow = monthlyCashFlow * 12;
  const annualGrossRent = effectiveRent * 12;
  const grossYield = price > 0 ? (annualGrossRent / price) * 100 : 0;
  const operatingExpensesAnnual = monthlyExpenses * 12;
  const capRate = price > 0 ? ((annualGrossRent - operatingExpensesAnnual) / price) * 100 : 0;
  const cashInvested = downPayment + Math.max(0, Number(payload.closingCosts) || 0);
  const cashOnCash = cashInvested > 0 ? (annualCashFlow / cashInvested) * 100 : 0;
  const breakEvenOccupancy =
    monthlyRent > 0 ? ((mortgage + monthlyExpenses) / monthlyRent) * 100 : null;

  const projections = [1, 3, 5, 10].map((year) => {
    const projectedValue = price * Math.pow(1 + appreciationPercent / 100, year);
    const projectedAnnualRent =
      annualGrossRent * Math.pow(1 + rentGrowthPercent / 100, year);
    const cumulativeCashFlow = Array.from({ length: year }).reduce((sum, _, index) => {
      const rent = effectiveRent * 12 * Math.pow(1 + rentGrowthPercent / 100, index);
      return sum + rent - mortgage * 12 - operatingExpensesAnnual;
    }, 0);
    return {
      year,
      projectedValue: round(projectedValue),
      projectedAnnualRent: round(projectedAnnualRent),
      cumulativeCashFlow: round(cumulativeCashFlow),
      estimatedEquity: round(
        projectedValue -
          Math.max(0, loanPrincipal - mortgage * 12 * year)
      ),
    };
  });

  return {
    available: true,
    inputs: {
      price,
      downPaymentPercent,
      interestRate,
      termYears,
      monthlyRent,
      occupancyPercent,
      monthlyExpenses,
      appreciationPercent,
      rentGrowthPercent,
    },
    summary: {
      downPayment: round(downPayment),
      loanPrincipal: round(loanPrincipal),
      estimatedMonthlyMortgage: round(mortgage),
      effectiveMonthlyRent: round(effectiveRent),
      monthlyCashFlow: round(monthlyCashFlow),
      annualCashFlow: round(annualCashFlow),
      grossYield: Number(grossYield.toFixed(2)),
      capRate: Number(capRate.toFixed(2)),
      cashOnCash: Number(cashOnCash.toFixed(2)),
      cashInvested: round(cashInvested),
      breakEvenOccupancy:
        breakEvenOccupancy === null ? null : Number(breakEvenOccupancy.toFixed(1)),
    },
    projections,
    currency: 'RWF',
    disclaimer:
      'Illustrative estimate only. It excludes taxes, vacancy beyond the occupancy assumption, maintenance surprises, transaction costs and financing changes. It is not financial advice or a guaranteed return.',
  };
};
