
import { PetProfile, MealRecommendation, Product } from './types';
import { productCatalog } from './fixtures/products';


const ACTIVITY_FACTORS: Record<string, Record<string, number>> = {
    dog: { low: 1.2, moderate: 1.6, high: 2.0 },
    cat: { low: 1.0, moderate: 1.2, high: 1.4 },
};


function getLifeStageFactor(species: string, ageYears: number): number {
    if (species === 'dog') {
        if (ageYears < 1) return 2.0;       // puppy
        if (ageYears <= 2) return 1.6;      // young adult
        if (ageYears >= 8) return 1.0;      // senior
        return 1.4;                          // adult
    }
    // cat
    if (ageYears < 1) return 2.5;         // kitten
    if (ageYears >= 10) return 1.0;       // senior
    return 1.2;                            // adult
}


const PROTEIN_ALLERGY_MAP: Record<string, string[]> = {
    chicken: ['chicken'],
    beef: ['beef'],
    fish: ['fish'],
    lamb: [],
    turkey: [],
    venison: [],
    duck: [],
};

const ALL_PROTEINS = Object.keys(PROTEIN_ALLERGY_MAP);



export function calculateRER(weightKg: number): number {
    return 70 * Math.pow(weightKg, 0.75);
}


export function calculateDailyKcal(pet: PetProfile): number {
    const rer = calculateRER(pet.weightKg);
    const activityFactor = ACTIVITY_FACTORS[pet.species]?.[pet.activityLevel] ?? 1.4;
    const lifeStageFactor = getLifeStageFactor(pet.species, pet.ageYears);
    const combinedFactor = Math.max(activityFactor, lifeStageFactor);
    return Math.round(rer * combinedFactor);
}


export function filterProteins(allergies: string[]): string[] {
    const normalised = allergies.map((a) => a.toLowerCase());
    if (normalised.includes('none')) return ALL_PROTEINS;

    return ALL_PROTEINS.filter((protein) => {
        const conflicts = PROTEIN_ALLERGY_MAP[protein];
        return !conflicts.some((c) => normalised.includes(c));
    });
}

export function selectProducts(
    species: string,
    safeProteins: string[],
    grainAllergy: boolean
): Product[] {
    return productCatalog.filter((p) => {
        const speciesMatch = p.species.includes(species as any);
        const proteinMatch = p.proteins.some((pr) => safeProteins.includes(pr));
        const grainSafe = !grainAllergy || p.type === 'raw' || !p.name.toLowerCase().includes('oat');
        return speciesMatch && proteinMatch && grainSafe;
    });
}


function buildPlanName(pet: PetProfile, topProtein: string): string {
    let stage = 'Adult';
    if (pet.species === 'dog') {
        if (pet.ageYears < 1) stage = 'Puppy';
        else if (pet.ageYears >= 8) stage = 'Senior';
    } else {
        if (pet.ageYears < 1) stage = 'Kitten';
        else if (pet.ageYears >= 10) stage = 'Senior';
    }
    const levelLabel =
        pet.activityLevel === 'high' ? 'Active' : pet.activityLevel === 'low' ? 'Gentle' : 'Balanced';
    const proteinLabel = topProtein.charAt(0).toUpperCase() + topProtein.slice(1);
    return `${levelLabel} ${stage} — ${proteinLabel} Plan`;
}


export function generateRecommendation(pet: PetProfile): MealRecommendation {
    const dailyKcal = calculateDailyKcal(pet);
    const safeProteins = filterProteins(pet.allergies);
    const grainAllergy = pet.allergies.map((a) => a.toLowerCase()).includes('grain');

    const dailyPortionGrams = Math.round(dailyKcal / 1);

    const matchingProducts = selectProducts(pet.species, safeProteins, grainAllergy);

    const topProducts = matchingProducts.slice(0, 3);
    const topProtein = safeProteins[0] ?? 'lamb';

    return {
        petId: pet.id,
        planName: buildPlanName(pet, topProtein),
        dailyKcal,
        dailyPortionGrams,
        recommendedProteins: safeProteins.slice(0, 4),
        products: topProducts.map(({ proteins, species, type, ...rest }) => rest),
    };
}