import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";
import type { User } from "../../drizzle/schema";

const adminUser: User = {
  id: 1,
  openId: "admin-user",
  email: "admin@example.com",
  name: "Admin User",
  loginMethod: "manus",
  role: "admin",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

const regularUser: User = {
  id: 2,
  openId: "regular-user",
  email: "user@example.com",
  name: "Regular User",
  loginMethod: "manus",
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function createContext(user?: User): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("doctors router", () => {
  describe("list", () => {
    it("should return empty list initially", async () => {
      const caller = appRouter.createCaller(createContext());
      const result = await caller.doctors.list({});
      expect(Array.isArray(result)).toBe(true);
    });

    it("should filter by governorate", async () => {
      const caller = appRouter.createCaller(createContext());
      const result = await caller.doctors.list({ governorate: "بغداد" });
      expect(Array.isArray(result)).toBe(true);
      result.forEach((doctor) => {
        expect(doctor.governorate).toBe("بغداد");
      });
    });

    it("should filter by specialty", async () => {
      const caller = appRouter.createCaller(createContext());
      const result = await caller.doctors.list({ specialty: "طب عام" });
      expect(Array.isArray(result)).toBe(true);
      result.forEach((doctor) => {
        expect(doctor.specialty).toBe("طب عام");
      });
    });
  });

  describe("create", () => {
    it("should reject non-admin users", async () => {
      const caller = appRouter.createCaller(createContext(regularUser));
      try {
        await caller.doctors.create({
          name: "Test Doctor",
          specialty: "طب عام",
          governorate: "بغداد",
          location: "Test Location",
          workingHours: JSON.stringify({ from: "09:00", to: "17:00" }),
          workingDays: JSON.stringify(["السبت", "الأحد"]),
        });
        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("should allow admin users to create doctors", async () => {
      const caller = appRouter.createCaller(createContext(adminUser));
      const result = await caller.doctors.create({
        name: "Dr. Test",
        specialty: "طب عام",
        governorate: "بغداد",
        location: "Test Clinic",
        workingHours: JSON.stringify({ from: "09:00", to: "17:00" }),
        workingDays: JSON.stringify(["السبت", "الأحد"]),
      });
      expect(result).toBeDefined();
    });
  });

  describe("getRatings", () => {
    it("should return ratings for a doctor", async () => {
      const caller = appRouter.createCaller(createContext());
      try {
        const result = await caller.doctors.getRatings(1);
        expect(result).toHaveProperty("ratings");
        expect(result).toHaveProperty("averageRating");
        expect(result).toHaveProperty("ratingCount");
      } catch (error: any) {
        expect(error.code).toBe("NOT_FOUND");
      }
    });
  });

  describe("addRating", () => {
    it("should add a rating to a doctor", async () => {
      const caller = appRouter.createCaller(createContext());
      try {
        const result = await caller.doctors.addRating({
          doctorId: 1,
          rating: 5,
          comment: "Great doctor",
          visitorName: "John Doe",
        });
        expect(result).toHaveProperty("success");
        expect(result.success).toBe(true);
      } catch (error: any) {
        expect(error.code).toBe("NOT_FOUND");
      }
    });

    it("should reject invalid ratings", async () => {
      const caller = appRouter.createCaller(createContext());
      try {
        await caller.doctors.addRating({
          doctorId: 1,
          rating: 6,
          comment: "Invalid rating",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });
});
