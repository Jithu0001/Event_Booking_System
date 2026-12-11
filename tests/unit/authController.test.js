
const authService = require("../../src/services/authService");
const authController = require("../../src/controllers/authController");

jest.mock("../../src/services/authService");

describe("Auth Controller - Registration", () => {
    let req;
    let res;
    let next;

    beforeEach(() => {
        jest.clearAllMocks();

        req = {
            body: {
                name: "John",
                email: "john@gmail.com",
                password: "password123"
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };

        next = jest.fn();
    });

    describe("register", () => {
        it("should register a user and return 201", async () => {
            const createdUser = {
                _id: "user123",
                name: "John",
                email: "john@gmail.com",
                role: "user"
            };

            authService.registerUser.mockResolvedValue(createdUser);

            await authController.register(req, res, next);

            expect(authService.registerUser).toHaveBeenCalledWith(req.body);

            expect(res.status).toHaveBeenCalledWith(201);

            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                message: "User registered successfully",
                data: {
                    user: createdUser
                }
            });
        });

        it("should forward duplicate email errors to error handler", async () => {
            authService.registerUser.mockRejectedValue(
                new Error("Email already registered")
            );

            await authController.register(req, res, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: "Email already registered"
                })
            );

            expect(res.status).not.toHaveBeenCalled();
            expect(res.json).not.toHaveBeenCalled();
        });

        it("should forward unexpected errors to error handler", async () => {
            authService.registerUser.mockRejectedValue(
                new Error("Database error")
            );

            await authController.register(req, res, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: "Database error"
                })
            );
        });
    });
});
