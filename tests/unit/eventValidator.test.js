
const {
  validateCreateEvent,
  validateUpdateEvent,
} = require("../../src/validators/eventValidator");

describe("Event Validator", () => {
  const validEvent = {
    title: "Tech Conference 2027",
    description: "A technology conference for developers",
    eventCode: "TECH2027",
    date: "2027-06-15T10:00:00.000Z",
    venue: "Hyderabad Convention Center",
    price: 500,
    totalSeats: 100,
    availableSeats: 100,
  };

  describe("Create Event Validation", () => {
    it("should accept valid event data", () => {
      const { error, value } = validateCreateEvent(validEvent);

      expect(error).toBeUndefined();
       expect(value).toMatchObject({
        ...validEvent,
        date: new Date('2027-06-15T10:00:00.000Z'),
    });
    });

    it("should reject missing required fields", () => {
      const { error } = validateCreateEvent({});

      expect(error).toBeDefined();
      expect(error.details.length).toBeGreaterThan(0);
    });

    it("should reject an empty title", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        title: "",
      });

      expect(error).toBeDefined();
    });

    it("should reject an empty description", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        description: "",
      });

      expect(error).toBeDefined();
    });

    it("should reject an empty event code", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        eventCode: "",
      });

      expect(error).toBeDefined();
    });

    it("should reject an invalid date", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        date: "invalid-date",
      });

      expect(error).toBeDefined();
    });

    it("should reject a missing venue", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        venue: "",
      });

      expect(error).toBeDefined();
    });

    it("should reject a negative ticket price", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        price: -100,
      });

      expect(error).toBeDefined();
    });

    it("should allow a zero ticket price", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        price: 0,
      });

      expect(error).toBeUndefined();
    });

    it("should reject non-numeric ticket prices", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        price: "five hundred",
      });

      expect(error).toBeDefined();
    });

    it("should reject zero total seats", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        totalSeats: 0,
      });

      expect(error).toBeDefined();
    });

    it("should reject negative total seats", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        totalSeats: -10,
      });

      expect(error).toBeDefined();
    });

    it("should reject negative available seats", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        availableSeats: -5,
      });

      expect(error).toBeDefined();
    });

    it("should reject available seats exceeding total seats", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        totalSeats: 100,
        availableSeats: 120,
      });

      expect(error).toBeDefined();
    });

    it("should reject decimal seat quantities", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        totalSeats: 10.5,
      });

      expect(error).toBeDefined();
    });

    it("should reject unexpected fields such as createdBy", () => {
      const { error } = validateCreateEvent({
        ...validEvent,
        createdBy: "some-user-id",
      });

      expect(error).toBeDefined();
    });

    it("should trim whitespace from string fields", () => {
      const { error, value } = validateCreateEvent({
        ...validEvent,
        title: "  Tech Conference 2027  ",
        venue: "  Hyderabad Convention Center  ",
      });

      expect(error).toBeUndefined();
      expect(value.title).toBe("Tech Conference 2027");
      expect(value.venue).toBe("Hyderabad Convention Center");
    });

    it("should convert event code to uppercase", () => {
      const { error, value } = validateCreateEvent({
        ...validEvent,
        eventCode: "tech2027",
      });

      expect(error).toBeUndefined();
      expect(value.eventCode).toBe("TECH2027");
    });
  });

  describe("Update Event Validation", () => {
    it("should accept valid partial update data", () => {
      const { error, value } = validateUpdateEvent({
        title: "Updated Tech Conference",
        price: 750,
      });

      expect(error).toBeUndefined();
      expect(value).toMatchObject({
        title: "Updated Tech Conference",
        price: 750,
      });
    });

    it("should reject an empty update object", () => {
      const { error } = validateUpdateEvent({});

      expect(error).toBeDefined();
    });

    it("should reject a negative price during update", () => {
      const { error } = validateUpdateEvent({
        price: -50,
      });

      expect(error).toBeDefined();
    });

    it("should reject zero total seats during update", () => {
      const { error } = validateUpdateEvent({
        totalSeats: 0,
      });

      expect(error).toBeDefined();
    });

    it("should reject negative available seats during update", () => {
      const { error } = validateUpdateEvent({
        availableSeats: -5,
      });

      expect(error).toBeDefined();
    });

    it("should reject unexpected fields during update", () => {
      const { error } = validateUpdateEvent({
        createdBy: "some-user-id",
      });

      expect(error).toBeDefined();
    });

    it("should not allow eventCode to be changed during update", () => {
      const { error } = validateUpdateEvent({
        eventCode: "NEWCODE2027",
      });

      expect(error).toBeDefined();
    });

    it("should reject decimal seat quantities during update", () => {
      const { error } = validateUpdateEvent({
        availableSeats: 10.5,
      });

      expect(error).toBeDefined();
    });
  });
});
