/** Client-side mirror of the Convex performance calculation, used for live
 *  previews in the evaluation form. The authoritative calculation lives in
 *  src/convex/lib/performance.ts. */

export interface RatingBand {
  min: number;
  label: string;
  color: string;
}

export const RATING_BANDS: RatingBand[] = [
  { min: 90, label: "Excellent", color: "emerald" },
  { min: 80, label: "Very Good", color: "sky" },
  { min: 70, label: "Good", color: "blue" },
  { min: 60, label: "Satisfactory", color: "amber" },
  { min: 0, label: "Needs Improvement", color: "rose" },
];

export function ratingFor(percentage: number): string {
  for (const band of RATING_BANDS) {
    if (percentage >= band.min) return band.label;
  }
  return RATING_BANDS[RATING_BANDS.length - 1].label;
}

export interface CriterionInput {
  _id: string;
  name: string;
  category: string;
  maximumScore: number;
  weightage: number;
}

export interface CategoryResult {
  criteriaId: string;
  name: string;
  category: string;
  score: number;
  maximumScore: number;
  weightage: number;
  categoryPercent: number;
  weightedScore: number;
  comment?: string;
}

export interface PerformanceResult {
  categories: CategoryResult[];
  totalScore: number;
  percentage: number;
  rating: string;
}

export function computePerformance(
  criteria: CriterionInput[],
  responses: Array<{ criteriaId: string; score: number; comment?: string }>,
): PerformanceResult {
  const categories: CategoryResult[] = [];
  let totalWeighted = 0;
  let weightSum = 0;

  for (const criterion of criteria) {
    const response = responses.find((r) => r.criteriaId === criterion._id);
    const score = response?.score ?? 0;
    const maximumScore = criterion.maximumScore || 5;
    const categoryPercent = maximumScore > 0 ? (score / maximumScore) * 100 : 0;
    const weightedScore = (categoryPercent * criterion.weightage) / 100;
    totalWeighted += weightedScore;
    weightSum += criterion.weightage;

    categories.push({
      criteriaId: criterion._id,
      name: criterion.name,
      category: criterion.category,
      score,
      maximumScore,
      weightage: criterion.weightage,
      categoryPercent: Math.round(categoryPercent * 10) / 10,
      weightedScore: Math.round(weightedScore * 10) / 10,
      comment: response?.comment,
    });
  }

  const percentage =
    weightSum > 0
      ? Math.round((totalWeighted / (weightSum / 100)) * 10) / 10
      : 0;

  return {
    categories,
    totalScore: percentage,
    percentage,
    rating: ratingFor(percentage),
  };
}

const RECOMMENDATIONS: Record<string, string> = {
  "Teaching Quality":
    "Consider structured teaching workshops, peer observation, and incorporating varied instructional methods to strengthen lesson delivery.",
  "Subject Knowledge":
    "Encourage continued professional development in the subject area, including advanced coursework and participation in academic conferences.",
  Communication:
    "Practice structured communication techniques, seek regular feedback on clarity, and use concise, well-organized explanations.",
  "Classroom Management":
    "Consider classroom management training and structured classroom engagement techniques to improve discipline and lesson flow.",
  "Student Engagement":
    "Introduce more interactive activities, group work, and active-learning strategies to boost student participation.",
  Professionalism:
    "Review punctuality and workflow commitments; establish personal reminders and time-management systems to meet responsibilities consistently.",
};

export function recommendationsFor(categories: CategoryResult[]): string[] {
  return categories
    .filter((c) => c.score > 0 && c.categoryPercent < 60)
    .map((c) => {
      const template = RECOMMENDATIONS[c.name] ?? RECOMMENDATIONS[c.category];
      if (template) return `${c.name}: ${template}`;
      return `${c.name}: Focused development in this area is recommended to bring performance above the 60% threshold.`;
    });
}
