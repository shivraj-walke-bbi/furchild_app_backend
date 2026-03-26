
export type Species = 'dog' | 'cat';

export type ActivityLevel = 'low' | 'moderate' | 'high';

export type Allergy = 'chicken' | 'beef' | 'fish' | 'grain' | 'dairy' | 'none';

export interface PetProfile {
    id: string;
    name: string;
    species: Species;
    breed: string;
    ageYears: number;
    ageMonths: number;
    weightKg: number;
    activityLevel: ActivityLevel;
    allergies: Allergy[];
    createdAt: string;
}

export interface Product {
    id: string;
    name: string;
    description: string;
    priceAed: number;
    imageUrl: string;
    proteins: string[];        // e.g. ['lamb'] — which proteins this product contains
    species: Species[];        // e.g. ['dog', 'cat'] — which species it's suitable for
    type: 'raw' | 'dry';      // food type — affects calorie-per-gram calculation
}

export interface MealRecommendation {
    petId: string;
    planName: string;
    dailyKcal: number;
    dailyPortionGrams: number;
    recommendedProteins: string[];
    products: Omit<Product, 'proteins' | 'species' | 'type'>[];  // We strip internal fields before sending to client
}