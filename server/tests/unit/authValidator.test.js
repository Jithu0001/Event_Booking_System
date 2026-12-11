const { validateRegistration, validateLogin } = require("../../src/validators/authValidator");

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

describe("Login Validation", () => {

  it("should accept valid login data", () => {
    const input = {
      email: "john@example.com",
      password: "password123"
    };

    const { error, value } = validateLogin(input);

    expect(error).toBeUndefined();
    expect(value).toEqual(input);
  });

  it("should reject missing email", () => {
    const input = {
      password: "password123"
    };

    const { error } = validateLogin(input);

    expect(error).toBeDefined();
  });

  it("should reject invalid email", () => {
    const input = {
      email: "invalid-email",
      password: "password123"
    };

    const { error } = validateLogin(input);

    expect(error).toBeDefined();
  });

  it("should reject missing password", () => {
    const input = {
      email: "john@example.com"
    };

    const { error } = validateLogin(input);

    expect(error).toBeDefined();
  });

  it("should reject empty password", () => {
    const input = {
      email: "john@example.com",
      password: ""
    };

    const { error } = validateLogin(input);

    expect(error).toBeDefined();
  });

  it("should reject non-string password", () => {
    const input = {
      email: "john@example.com",
      password: 12345678
    };

    const { error } = validateLogin(input);

    expect(error).toBeDefined();
  });

  it("should reject unexpected fields", () => {
    const input = {
      email: "john@example.com",
      password: "password123",
      role: "admin"
    };

    const { error } = validateLogin(input);

    expect(error).toBeDefined();
  });

  it("should trim and lowercase email", () => {
    const input = {
      email: "  JOHN@EXAMPLE.COM  ",
      password: "password123"
    };

    const { error, value } = validateLogin(input);

    expect(error).toBeUndefined();
    expect(value.email).toBe("john@example.com");
  });

});