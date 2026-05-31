import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const companyProfileSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  country: z.string().min(1, "Country is required"),
  address: z.string().min(5, "Address is required"),
  primaryContact: z.string().min(2, "Contact name is required"),
  phone: z.string().min(7, "Phone number is required"),
  employeeCount: z.string().min(1, "Employee count is required"),
});

export const technicalRequirementsSchema = z.object({
  technologyNode: z.string().min(1, "Technology node is required"),
  designType: z.string().min(1, "Design type is required"),
  annualWaferVolume: z.string().min(1, "Annual volume is required"),
  fabProcess: z.string().min(1, "Fab process is required"),
  applicationArea: z.string().min(1, "Application area is required"),
});

export const complianceSchema = z.object({
  ndaSigned: z.boolean().refine((v) => v === true, {
    message: "You must acknowledge the NDA to proceed",
  }),
  exportControl: z.string().min(1, "Export control classification is required"),
  endUseApp: z.string().min(10, "Please describe the end-use application (min 10 chars)"),
  htsCode: z.string().optional(),
});

export const productInterestSchema = z.object({
  productCategories: z
    .array(z.string())
    .min(1, "Select at least one product category"),
  targetQuarter: z.string().min(1, "Target quarter is required"),
  estimatedRevenue: z.string().min(1, "Estimated revenue range is required"),
  notes: z.string().optional(),
});

export const sapGeneralDataSchema = z.object({
  sapAccountGroup: z.string().min(1, "Account group is required"),
  sapSearchTerm1: z.string().min(1, "Search term is required").max(20, "Max 20 characters"),
  sapSearchTerm2: z.string().max(20, "Max 20 characters").optional().or(z.literal("")),
  sapLanguage: z.string().min(1, "Language is required"),
  sapCurrency: z.string().min(1, "Currency is required"),
  sapIndustry: z.string().min(1, "Industry key is required"),
  sapCustomerClass: z.string().min(1, "Customer class is required"),
  sapTaxNumber1: z.string().min(1, "Tax number is required"),
  sapVatRegNumber: z.string().optional().or(z.literal("")),
  sapTaxJurisdiction: z.string().optional().or(z.literal("")),
  sapStreet: z.string().min(2, "Street is required"),
  sapHouseNumber: z.string().optional().or(z.literal("")),
  sapCity: z.string().min(1, "City is required"),
  sapPostalCode: z.string().min(1, "Postal code is required"),
  sapRegion: z.string().min(1, "Region / state is required").max(3, "Max 3 characters"),
  sapPoBox: z.string().optional().or(z.literal("")),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CompanyProfileInput = z.infer<typeof companyProfileSchema>;
export type TechnicalRequirementsInput = z.infer<typeof technicalRequirementsSchema>;
export type ComplianceInput = z.infer<typeof complianceSchema>;
export type ProductInterestInput = z.infer<typeof productInterestSchema>;
export type SapGeneralDataInput = z.infer<typeof sapGeneralDataSchema>;

export const masterDataSchema = z.object({
  // KNA1
  companyName:    z.string().min(2, "Company name is required"),
  accountGroup:   z.string().min(1, "Account group is required"),
  searchTerm1:    z.string().max(20).optional().or(z.literal("")),
  searchTerm2:    z.string().max(20).optional().or(z.literal("")),
  language:       z.string().optional().or(z.literal("")),
  currency:       z.string().optional().or(z.literal("")),
  industry:       z.string().optional().or(z.literal("")),
  customerClass:  z.string().optional().or(z.literal("")),
  taxNumber1:     z.string().min(1, "Tax number is required"),
  vatRegNumber:   z.string().optional().or(z.literal("")),
  taxJurisdiction:z.string().optional().or(z.literal("")),
  street:         z.string().min(2, "Street is required"),
  houseNumber:    z.string().optional().or(z.literal("")),
  city:           z.string().min(1, "City is required"),
  postalCode:     z.string().min(1, "Postal code is required"),
  region:         z.string().min(1, "Region is required"),
  country:        z.string().min(1, "Country is required"),
  phone:          z.string().optional().or(z.literal("")),
  email:          z.string().email("Invalid email").optional().or(z.literal("")),
  // KNB1
  companyCode:           z.string().optional().or(z.literal("")),
  reconciliationAccount: z.string().optional().or(z.literal("")),
  sortKey:               z.string().optional().or(z.literal("")),
  paymentTermsCC:        z.string().optional().or(z.literal("")),
  dunningProcedure:      z.string().optional().or(z.literal("")),
  creditControlArea:     z.string().optional().or(z.literal("")),
  creditLimit:           z.string().optional().or(z.literal("")),
  riskCategory:          z.string().optional().or(z.literal("")),
  // KNVV
  salesOrg:           z.string().optional().or(z.literal("")),
  distributionChannel:z.string().optional().or(z.literal("")),
  division:           z.string().optional().or(z.literal("")),
  customerGroup:      z.string().optional().or(z.literal("")),
  salesAreaCurrency:  z.string().optional().or(z.literal("")),
  paymentTermsSA:     z.string().optional().or(z.literal("")),
  incoterms1:         z.string().optional().or(z.literal("")),
  incoterms2:         z.string().optional().or(z.literal("")),
  shippingConditions: z.string().optional().or(z.literal("")),
  deliveryPriority:   z.string().optional().or(z.literal("")),
});

export type MasterDataInput = z.infer<typeof masterDataSchema>;
