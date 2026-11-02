import type {RentalOccasion} from "./occasions";
export const rentalPriorities=["prestige","roadPresence","luxury","comfort","space","elegance","sportiness","executiveFeel","photoAppeal","convoySuitability","affordability","ruggedness"] as const;
export type RentalPriority=typeof rentalPriorities[number];
export const rentalDurations=["HOURS","ONE_DAY","TWO_TO_THREE_DAYS","FOUR_TO_SEVEN_DAYS","MORE_THAN_A_WEEK"] as const;
export type RentalDuration=typeof rentalDurations[number];
export interface RentalDecisionInput {occasion:RentalOccasion;maxBudgetPerDay:number;passengers:number;priorities:readonly RentalPriority[];duration:RentalDuration}
export type RentalTraits=Partial<Record<RentalPriority,number>>;
export type OccasionSuitability=Partial<Record<RentalOccasion,number>>;
export type RentalDecisionSupport={enabled?:boolean;traits?:RentalTraits;occasionSuitability?:OccasionSuitability};
