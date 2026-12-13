const User = require("../../src/models/User");

describe("User Model", () => {
    describe("Schema validation", ()=> {
        test("should require name, email and password", () => {
            const user = new User({});
            const error = user.validateSync();
            expect(error.errors.name).toBeDefined();
            expect(error.errors.email).toBeDefined();
            expect(error.errors.password).toBeDefined();
        });
        test("should create a valid user with all required fields", () => {
            const user = new User({
                name:"Jithendra",
                email:"jithendra@gmail.com",
                password:"Hashed_Pass",
            });
            const error = user.validateSync();
            expect(error).toBeUndefined();
        });

        test("should convert the email to lowercase", ()=>{
            const user = new User({
                name:"Jithendra",
                email:"JITHENDRA@GMAIL.COM",
                password:"Hashed_Pass"
            });
            expect(user.email).toBe("jithendra@gmail.com")
        });
        test("should assign the user as the default role", () => {
            const user = new User({
                name:"Jithendra",
                email:"jithendra@gmail.com",
                password:"Hashed_Pass",
            });
            expect(user.role).toBe("user");
        });
        test("should accept the admin as a valid role", () => {
            const user = new User({
                name:"Admin",
                email:"admin@gmail.com",
                password:"Hashed_Pass",
                role:"admin",
            });
            const error = user.validateSync();
            expect(error).toBeUndefined();
        });
        test("should reject the invalid role", () => {
            const user = new User({
                name:"Admin",
                email:"admin@gmail.com",
                password:"Hashed_Pass",
                role:"superadmin",
            });
            const error = user.validateSync();
            expect(error.errors.role).toBeDefined();
        });
    })
})

describe("Schema configuration", ()=>{
    test("should define the email as a unique field", ()=>{
        const emailOptions = User.schema.path("email").options;
        expect(emailOptions.unique).toBe(true);
    });
    test("should enable timestamps", () => {
      expect(User.schema.options.timestamps).toBe(true);
    });
})