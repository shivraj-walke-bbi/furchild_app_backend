

import { Router, Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createPetSchema, petIdSchema } from '../domain/validation';
import { petStore } from '../data/pet.store';
import { generateRecommendation } from '../domain/recommendation.service';
import { AppError } from '../middleware/errorHandler';
import { PetProfile } from '../domain/types';

const router = Router();


router.post('/pets', (req: Request, res: Response, next: NextFunction) => {
    try {
        const validated = createPetSchema.parse(req.body);

        const pet: PetProfile = {
            ...validated,
            id: uuidv4(),                          // Generate a unique ID
            createdAt: new Date().toISOString(),   // Current timestamp
        };

        petStore.save(pet);

        res.status(201).json(pet);
    } catch (err) {
        next(err); // Pass errors to the global error handler
    }
});


router.get('/pets/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
        // Validate that the ID is a valid UUID
        const { id } = petIdSchema.parse(req.params);

        // Look up the pet
        const pet = petStore.findById(id);
        if (!pet) {
            throw new AppError(404, 'PET_NOT_FOUND', `Pet with id '${id}' not found`);
        }

        res.json(pet);
    } catch (err) {
        next(err);
    }
});


router.get('/pets/:id/recommendation', (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = petIdSchema.parse(req.params);

        const pet = petStore.findById(id);
        if (!pet) {
            throw new AppError(404, 'PET_NOT_FOUND', `Pet with id '${id}' not found`);
        }

        const recommendation = generateRecommendation(pet);

        res.json(recommendation);
    } catch (err) {
        next(err);
    }
});

export default router;