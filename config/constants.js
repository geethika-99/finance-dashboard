const ROLES = {
  VIEWER: "Viewer",
  ANALYST: "Analyst",
  ADMIN: "Admin",
};

const STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

const TRANSACTION_TYPES = {
  INCOME: "income",
  EXPENSE: "expense",
};

const CATEGORIES = [
  "Salary",
  "Freelance",
  "Investment",
  "Business",
  "Food",
  "Transport",
  "Utilities",
  "Healthcare",
  "Entertainment",
  "Education",
  "Shopping",
  "Rent",
  "Insurance",
  "Tax",
  "Other",
];

module.exports = { ROLES, STATUS, TRANSACTION_TYPES, CATEGORIES };
