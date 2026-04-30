export const ToastMessages = {
  // Auth
  REGISTER_SUCCESS: "Account created successfully! Welcome aboard.",
  LOGIN_SUCCESS: "Logged in successfully. Welcome back!",
  LOGOUT_SUCCESS: "You have been logged out successfully.",

  // Todo
  TODO_CREATED: "Todo created successfully.",
  TODO_UPDATED: "Todo updated successfully.",
  TODO_DELETED: "Todo deleted successfully.",
  TODO_FETCHED: "Todos fetched successfully.",
  TODO_NOTHING_CHANGED: "No changes were detected. Nothing was updated.",

  // Profile
  PROFILE_FETCHED: "Profile fetched successfully.",
};

export const ToastErrors = {
  // Auth
  EMAIL_ALREADY_REGISTERED: "This email is already registered.",
  USERNAME_ALREADY_TAKEN: "This username is already taken.",
  INVALID_CREDENTIALS: "Invalid email or password.",
  TOKEN_EXPIRED: "Your session has expired. Please login again.",
  NOT_AUTHENTICATED: "You must be logged in to access this resource.",

  // User
  USER_NOT_FOUND: "User not found.",

  // Todo
  TODO_NOT_FOUND: "Todo item not found.",
  TODO_ACCESS_DENIED: "You do not have permission to access this todo.",

  // Validation
  INVALID_EMAIL: "Please provide a valid email address.",
  PASSWORD_TOO_SHORT: "Password must be at least 6 characters.",
  FIELD_REQUIRED: "This field is required.",

  // General
  INTERNAL_SERVER_ERROR: "Something went wrong. Please try again later.",
  FORBIDDEN: "You are not authorized to perform this action.",
};

export const ToastSuccess = {
  // HTTP Status helpers
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,

  // Auth
  AUTH_OK: "Authentication successful.",
  
  // General
  OPERATION_SUCCESS: "Operation completed successfully.",
};
