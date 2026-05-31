import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const TECHNOLOGY_NODES = [
  "3nm", "5nm", "7nm", "10nm", "12nm", "14nm", "16nm",
  "22nm", "28nm", "40nm", "55nm", "65nm", "90nm",
  "110nm", "130nm", "180nm", "250nm+",
];

export const DESIGN_TYPES = ["ASIC", "FPGA", "SoC", "Memory", "Analog IC", "Mixed-Signal", "RF IC", "Power IC"];

export const FAB_PROCESSES = ["Logic / CMOS", "Analog / BiCMOS", "RF / SOI", "Power / BCD", "MEMS", "Photonics"];

export const APPLICATION_AREAS = [
  "Automotive", "AI / ML Accelerators", "Consumer Electronics",
  "Industrial Automation", "Telecommunications", "Defense & Aerospace",
  "Medical Devices", "Data Center / HPC", "IoT / Edge",
];

export const EMPLOYEE_RANGES = ["1–50", "51–200", "201–500", "501–1000", "1001–5000", "5000+"];

export const PRODUCT_CATEGORIES = [
  "Logic ICs", "Power Management", "RF & Analog", "Memory",
  "Microcontrollers (MCU)", "System-on-Chip (SoC)", "FPGAs", "Sensors",
];

export const REVENUE_RANGES = [
  "< $100K", "$100K – $500K", "$500K – $1M", "$1M – $5M", "$5M – $10M", "$10M+",
];

export const EXPORT_CONTROLS = ["EAR99", "ECCN 3A001", "ECCN 3A002", "ECCN 3E001", "ITAR Controlled", "Not sure / TBD"];

export const QUARTERS = ["Q3 2026", "Q4 2026", "Q1 2027", "Q2 2027", "Q3 2027", "Q4 2027+"];

// SAP General Data (KNA1) options
export const SAP_ACCOUNT_GROUPS = [
  { value: "KUNA", label: "KUNA – Domestic Customer" },
  { value: "EXPO", label: "EXPO – Export Customer" },
  { value: "INTR", label: "INTR – Intercompany" },
  { value: "KUNE", label: "KUNE – One-Time Customer" },
];

export const SAP_INDUSTRIES = [
  { value: "ELEC", label: "ELEC – Electronics" },
  { value: "AUTO", label: "AUTO – Automotive" },
  { value: "MECH", label: "MECH – Mechanical Engineering" },
  { value: "CHEM", label: "CHEM – Chemical" },
  { value: "AERO", label: "AERO – Aerospace & Defense" },
  { value: "MEDI", label: "MEDI – Medical Devices" },
  { value: "TELE", label: "TELE – Telecommunications" },
  { value: "ENER", label: "ENER – Energy" },
];

export const SAP_CUSTOMER_CLASSES = [
  { value: "A", label: "A – Key Account" },
  { value: "B", label: "B – Standard" },
  { value: "C", label: "C – Small / Occasional" },
  { value: "D", label: "D – Prospect" },
];

export const SAP_LANGUAGES = [
  { value: "EN", label: "EN – English" },
  { value: "DE", label: "DE – German" },
  { value: "FR", label: "FR – French" },
  { value: "JA", label: "JA – Japanese" },
  { value: "ZH", label: "ZH – Chinese" },
  { value: "KO", label: "KO – Korean" },
  { value: "ES", label: "ES – Spanish" },
];

export const SAP_CURRENCIES = [
  "USD", "EUR", "GBP", "JPY", "CNY", "KRW", "SGD", "TWD", "INR",
];

// SAP Company Code Data (KNB1) options
export const SAP_RISK_CATEGORIES = [
  { value: "A", label: "A – Low Risk" },
  { value: "B", label: "B – Medium Risk" },
  { value: "C", label: "C – High Risk" },
];

// SAP Sales Area Data (KNVV) options
export const SAP_INCOTERMS = [
  "EXW", "FCA", "CPT", "CIP", "DAP", "DPU", "DDP", "FAS", "FOB", "CFR", "CIF",
];

export const SAP_SHIPPING_CONDITIONS = [
  { value: "01", label: "01 – Standard" },
  { value: "02", label: "02 – Express" },
  { value: "03", label: "03 – Air Freight" },
  { value: "04", label: "04 – Sea Freight" },
  { value: "05", label: "05 – Courier" },
];

export const SAP_DELIVERY_PRIORITIES = [
  { value: "01", label: "01 – Very High" },
  { value: "02", label: "02 – High" },
  { value: "03", label: "03 – Normal" },
  { value: "04", label: "04 – Low" },
];

// Master Data approval-chain roles
export const APPROVAL_ROLES = ["REQUESTOR", "VALIDATOR", "L1_APPROVER", "L2_APPROVER", "MDC"] as const;
export type ApprovalRole = typeof APPROVAL_ROLES[number];

export const ROLE_LABELS: Record<string, string> = {
  CUSTOMER:    "Customer",
  ADMIN:       "Admin",
  REQUESTOR:   "Requestor",
  VALIDATOR:   "Validator",
  L1_APPROVER: "L1 Approver",
  L2_APPROVER: "L2 Approver",
  MDC:         "Master Data Creator",
};

export const ROLE_COLORS: Record<string, string> = {
  REQUESTOR:   "bg-indigo-100 text-indigo-700",
  VALIDATOR:   "bg-amber-100 text-amber-700",
  L1_APPROVER: "bg-blue-100 text-blue-700",
  L2_APPROVER: "bg-purple-100 text-purple-700",
  MDC:         "bg-green-100 text-green-700",
  ADMIN:       "bg-gray-100 text-gray-700",
  CUSTOMER:    "bg-slate-100 text-slate-700",
};

// Status display config for CustomerMasterRecord
export const MD_STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  DRAFT:               { label: "Draft",              color: "text-gray-600",   bg: "bg-gray-100" },
  PENDING_VALIDATION:  { label: "Pending Validation", color: "text-amber-700",  bg: "bg-amber-100" },
  PENDING_L1:          { label: "Pending L1 Approval",color: "text-blue-700",   bg: "bg-blue-100" },
  PENDING_L2:          { label: "Pending L2 Approval",color: "text-blue-700",   bg: "bg-blue-100" },
  PENDING_EXECUTION:   { label: "Pending Execution",  color: "text-purple-700", bg: "bg-purple-100" },
  EXECUTED:            { label: "Executed",            color: "text-green-700",  bg: "bg-green-100" },
  REJECTED:            { label: "Rejected",            color: "text-red-700",    bg: "bg-red-100" },
};

// Which status each role can act on
export const ROLE_PENDING_STATUS: Record<string, string> = {
  VALIDATOR:   "PENDING_VALIDATION",
  L1_APPROVER: "PENDING_L1",
  L2_APPROVER: "PENDING_L2",
  MDC:         "PENDING_EXECUTION",
};

// Status after approval by each role
export const NEXT_STATUS: Record<string, string> = {
  VALIDATOR:   "PENDING_L1",
  L1_APPROVER: "PENDING_L2",
  L2_APPROVER: "PENDING_EXECUTION",
  MDC:         "EXECUTED",
};

// Approval timeline levels
export const APPROVAL_LEVELS = [
  { level: 1, role: "VALIDATOR",   label: "Validation" },
  { level: 2, role: "L1_APPROVER", label: "L1 Approval" },
  { level: 3, role: "L2_APPROVER", label: "L2 Approval" },
  { level: 4, role: "MDC",         label: "Execution" },
] as const;
