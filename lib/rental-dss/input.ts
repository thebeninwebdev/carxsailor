import {z} from "zod";
import {rentalOccasionValues} from "./occasions";
import {rentalDurations,rentalPriorities} from "./types";
export const rentalDecisionInputSchema=z.strictObject({occasion:z.enum(rentalOccasionValues),maxBudgetPerDay:z.number().finite().positive().max(10_000_000),passengers:z.number().int().min(1).max(20),priorities:z.array(z.enum(rentalPriorities)).max(3).transform(values=>[...new Set(values)]),duration:z.enum(rentalDurations)});
