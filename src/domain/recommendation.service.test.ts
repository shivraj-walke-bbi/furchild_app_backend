

import {
    calculateRER,
    calculateDailyKcal,
    filterProteins,
    selectProducts,
    generateRecommendation,
} from './recommendation.service';
import { PetProfile } from './types';

function makePet(overrides: Partial<PetProfile> = {}): PetProfile {
    return {
        id: 'test-id',
        name: 'Bruno',
        species: 'dog',
        breed: 'Labrador Retriever',
        ageYears: 3,
        ageMonths: 2,
        weightKg: 28.5,
        activityLevel: 'high',
        allergies: ['none'],
        createdAt: new Date().toISOString(),
        ...overrides,
    };
}

describe('calculateRER', () => {
    it('computes RER correctly for a 28.5 kg dog', () => {
        const rer = calculateRER(28.5);
        // 70 * 28.5^0.75 ≈ 873
        expect(rer).toBeGreaterThan(850);
        expect(rer).toBeLessThan(900);
    });

    it('computes RER correctly for a 4 kg cat', () => {
        const rer = calculateRER(4);
        // 70 * 4^0.75 ≈ 198
        expect(rer).toBeGreaterThan(190);
        expect(rer).toBeLessThan(210);
    });
});

describe('calculateDailyKcal', () => {
    it('returns higher kcal for high-activity dogs than low-activity', () => {
        const highActivity = makePet({ activityLevel: 'high' });
        const lowActivity = makePet({ activityLevel: 'low' });
        expect(calculateDailyKcal(highActivity)).toBeGreaterThan(calculateDailyKcal(lowActivity));
    });

    it('returns higher kcal for puppies than seniors', () => {
        const puppy = makePet({ ageYears: 0, ageMonths: 6 });
        const senior = makePet({ ageYears: 10 });
        expect(calculateDailyKcal(puppy)).toBeGreaterThan(calculateDailyKcal(senior));
    });

    it('returns a reasonable caloric range for a medium adult dog', () => {
        const pet = makePet({ weightKg: 20, activityLevel: 'moderate' });
        const kcal = calculateDailyKcal(pet);
        expect(kcal).toBeGreaterThan(800);
        expect(kcal).toBeLessThan(1500);
    });
});

describe('filterProteins', () => {
    it('returns all proteins when allergies is ["none"]', () => {
        const result = filterProteins(['none']);
        expect(result).toContain('chicken');
        expect(result).toContain('beef');
        expect(result).toContain('fish');
        expect(result).toContain('lamb');
    });

    it('excludes chicken when pet is allergic to chicken', () => {
        const result = filterProteins(['chicken']);
        expect(result).not.toContain('chicken');
        expect(result).toContain('lamb');
        expect(result).toContain('turkey');
    });

    it('excludes multiple proteins for multiple allergies', () => {
        const result = filterProteins(['chicken', 'beef', 'fish']);
        expect(result).not.toContain('chicken');
        expect(result).not.toContain('beef');
        expect(result).not.toContain('fish');
        expect(result).toContain('lamb');
        expect(result).toContain('turkey');
        expect(result).toContain('venison');
        expect(result).toContain('duck');
    });
});

describe('selectProducts', () => {
    it('filters products by species', () => {
        const products = selectProducts('cat', ['fish', 'lamb', 'turkey'], false);
        products.forEach((p) => {
            expect(p.species).toContain('cat');
        });
    });

    it('excludes products with unsafe proteins', () => {
        const products = selectProducts('dog', ['lamb', 'turkey'], false);
        products.forEach((p) => {
            expect(p.proteins.some((pr) => ['lamb', 'turkey'].includes(pr))).toBe(true);
        });
    });
});

describe('generateRecommendation', () => {
    it('returns a complete recommendation object', () => {
        const pet = makePet();
        const rec = generateRecommendation(pet);
        expect(rec.petId).toBe(pet.id);
        expect(rec.planName).toBeTruthy();
        expect(rec.dailyKcal).toBeGreaterThan(0);
        expect(rec.dailyPortionGrams).toBeGreaterThan(0);
        expect(rec.recommendedProteins.length).toBeGreaterThan(0);
        expect(rec.products.length).toBeGreaterThanOrEqual(1);
    });

    it('excludes allergenic proteins from recommendation', () => {
        const pet = makePet({ allergies: ['chicken', 'beef'] });
        const rec = generateRecommendation(pet);
        expect(rec.recommendedProteins).not.toContain('chicken');
        expect(rec.recommendedProteins).not.toContain('beef');
    });

    it('generates different plans for dogs vs cats', () => {
        const dog = makePet({ species: 'dog', weightKg: 25 });
        const cat = makePet({ species: 'cat', weightKg: 4 });
        const dogRec = generateRecommendation(dog);
        const catRec = generateRecommendation(cat);
        expect(dogRec.dailyKcal).toBeGreaterThan(catRec.dailyKcal);
    });
});