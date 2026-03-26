

import { PetProfile } from '../domain/types';

const pets = new Map<string, PetProfile>();

export const petStore = {
    save(pet: PetProfile): PetProfile {
        pets.set(pet.id, pet);
        return pet;
    },

    findById(id: string): PetProfile | undefined {
        return pets.get(id);
    },

    findAll(): PetProfile[] {
        return Array.from(pets.values());
    },

    clear(): void {
        pets.clear();
    },
};