export const UserRolesEnum = {
  ADMIN: "ADMIN",
  ANALYST: "ANALYST",
  VIEWER: "VIEWER",
};

export const AvailableUserRoles = Object.values(UserRolesEnum);

export const RecordTypesEnum = {
  INCOME: "income",
  EXPENSE: "expense",
};

export const AvailableRecordTypes = Object.values(RecordTypesEnum);

export const UserStatusEnum = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
};

export const AvailableUserStatuses = Object.values(UserStatusEnum);
