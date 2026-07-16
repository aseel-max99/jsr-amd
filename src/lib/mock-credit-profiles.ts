export type MockCreditProfile = Readonly<{
  identityNumber: string;
  customerName: string;
  age: number;
  monthlySalary: number;
  employer: string;
  city: string;
  currentMonthlyObligations: number;
}>;

export const DEMO_IDENTITIES = {
  highIncome: "1000000001",
  mediumIncome: "1000000002",
  highObligations: "1000000003",
} as const;

const MOCK_CREDIT_PROFILES: readonly MockCreditProfile[] = [
  {
    identityNumber: DEMO_IDENTITIES.highIncome,
    customerName: "عبدالله محمد العتيبي",
    age: 34,
    monthlySalary: 38_000,
    employer: "شركة أرامكو السعودية",
    city: "الرياض",
    currentMonthlyObligations: 10_640,
  },
  {
    identityNumber: DEMO_IDENTITIES.mediumIncome,
    customerName: "سارة فهد القحطاني",
    age: 29,
    monthlySalary: 23_000,
    employer: "وزارة التعليم",
    city: "الرياض",
    currentMonthlyObligations: 8_200,
  },
  {
    identityNumber: DEMO_IDENTITIES.highObligations,
    customerName: "خالد سعيد الدوسري",
    age: 41,
    monthlySalary: 8_500,
    employer: "مؤسسة خاصة",
    city: "الرياض",
    currentMonthlyObligations: 5_780,
  },
];

export function findMockProfileByIdentity(identityNumber: string): MockCreditProfile | undefined {
  return MOCK_CREDIT_PROFILES.find((profile) => profile.identityNumber === identityNumber);
}
