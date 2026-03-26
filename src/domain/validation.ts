

import { z } from 'zod';

export const createPetSchema = z.object({
    name: z.string().min(1, 'Pet name is required').max(50),
    species: z.enum(['dog', 'cat']),
    breed: z.string().min(1, 'Breed is required'),
    ageYears: z.number().int().min(0).max(25),
    ageMonths: z.number().int().min(0).max(11),
    weightKg: z.number().positive('Weight must be positive').max(100),
    activityLevel: z.enum(['low', 'moderate', 'high']),
    allergies: z.array(
        z.enum(['chicken', 'beef', 'fish', 'grain', 'dairy', 'none'])
    ).min(1, 'Select at least one allergy option'),
});

export type CreatePetInput = z.infer<typeof createPetSchema>;

export const petIdSchema = z.object({
    id: z.string().uuid('Invalid pet ID format'),
});