const request = require("supertest");
const app = require("../../src/app");

describe("GET /api/health", () =>{
    test("Should return 200 with API health information", async ()=>{
        const response = await request(app).get("/api/health");
        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({
            status:"success",
            message:"Event Booking API is successfully running"
        })
    })
})