import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getRatingsByDoctorId,
  createRating,
  getAverageRating,
} from "../db";
import { TRPCError } from "@trpc/server";

const doctorInputSchema = z.object({
  name: z.string().min(1, "Name is required"),
  specialty: z.string().min(1, "Specialty is required"),
  governorate: z.string().min(1, "Governorate is required"),
  location: z.string().min(1, "Location is required"),
  workingHours: z.string().min(1, "Working hours are required"),
  workingDays: z.string().min(1, "Working days are required"),
  phone: z.string().optional(),
  email: z.string().email().optional(),
});

const ratingInputSchema = z.object({
  doctorId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
  visitorName: z.string().optional(),
});

export const doctorsRouter = router({
  // Public procedures
  list: publicProcedure
    .input(
      z.object({
        governorate: z.string().optional(),
        specialty: z.string().optional(),
        location: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const doctors = await getAllDoctors();
      
      return doctors.filter((doctor) => {
        if (input.governorate && doctor.governorate !== input.governorate) return false;
        if (input.specialty && doctor.specialty !== input.specialty) return false;
        if (
          input.location &&
          !doctor.location.toLowerCase().includes(input.location.toLowerCase())
        )
          return false;
        return true;
      });
    }),

  getById: publicProcedure
    .input(z.number().int().positive())
    .query(async ({ input }) => {
      const doctor = await getDoctorById(input);
      if (!doctor) throw new TRPCError({ code: "NOT_FOUND" });
      
      const ratings = await getRatingsByDoctorId(input);
      const { average, count } = await getAverageRating(input);
      
      return {
        ...doctor,
        ratings,
        averageRating: average,
        ratingCount: count,
      };
    }),

  // Protected procedures (admin only)
  create: protectedProcedure
    .input(doctorInputSchema)
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      const result = await createDoctor(input);
      return result;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
        data: doctorInputSchema.partial(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      await updateDoctor(input.id, input.data);
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.number().int().positive())
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      await deleteDoctor(input);
      return { success: true };
    }),

  // Rating procedures (public)
  addRating: publicProcedure
    .input(ratingInputSchema)
    .mutation(async ({ input }) => {
      const doctor = await getDoctorById(input.doctorId);
      if (!doctor) throw new TRPCError({ code: "NOT_FOUND" });
      
      await createRating(input);
      const { average, count } = await getAverageRating(input.doctorId);
      
      return {
        success: true,
        averageRating: average,
        ratingCount: count,
      };
    }),

  getRatings: publicProcedure
    .input(z.number().int().positive())
    .query(async ({ input }) => {
      const ratings = await getRatingsByDoctorId(input);
      const { average, count } = await getAverageRating(input);
      
      return {
        ratings,
        averageRating: average,
        ratingCount: count,
      };
    }),
});
