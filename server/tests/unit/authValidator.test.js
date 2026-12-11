const { validateRegistration } = require("../../src/validators/authValidator");

describe("Registration Validation", () => {
  const validUser = {
    name: "Jithendra",
    email: "jithendra@gmail.com",
    password: "password123",
  };

  test("should accept the valid registration data", () => {
    const result = validateRegistration(validUser);
    expect(result.error).toBeUndefined();
  });
  test("should the reject the missing name", () => {
    const { name, ...user } = validUser;
    const result = validateRegistration(name);
    expect(result.error).toBeDefined();
  });
  test("should reject an empty name", () => {
    const result = validateRegistration({
      ...validUser,
      name: " ",
    });

    expect(result.error).toBeDefined();
  });
  test("should reject an invalid email", () => {
    const result = validateRegistration({
      ...validUser,
      email: "invalid-email",
    });

    expect(result.error).toBeDefined();
  });
  test("should reject a missing email", () => {
    const { email, ...user } = validUser;

    const result = validateRegistration(user);

    expect(result.error).toBeDefined();
  });
  test("should reject a password shorter than 8 characters", () => {
    const result = validateRegistration({
      ...validUser,
      password: "abc123",
    });

    expect(result.error).toBeDefined();
  });
  test("should reject a non-string password", () => {
    const result = validateRegistration({
      ...validUser,
      password: 12345678,
    });
  });
  test("should reject a supplied role field", () => {
    const result = validateRegistration({
      ...validUser,
      role: "admin",
    });
    expect(result.error).toBeDefined();
  });
});
