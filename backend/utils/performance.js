export const RATING_BANDS = [
  { min: 90, label: "Excellent", color: "emerald" },
  { min: 80, label: "Very Good", color: "sky" },
  { min: 70, label: "Good", color: "blue" },
  { min: 60, label: "Satisfactory", color: "amber" },
  { min: 0, label: "Needs Improvement", color: "rose" },
];

export function ratingFor(percentage) {
  for (const band of RATING_BANDS) {
    if (percentage >= band.min) return band.label;
  }
  return RATING_BANDS[RATING_BANDS.length - 1].label;
}

const RECOMMENDATIONS = {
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

export function computePerformance(criteriaList, responses) {
  const categories = [];
  let totalWeighted = 0;
  let weightSum = 0;

  for (const criterion of criteriaList) {
    const response = responses.find(
      (r) => r.criteriaId.toString() === criterion._id.toString()
    );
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
  const rating = ratingFor(percentage);

  const recommendations = categories
    .filter((c) => c.score > 0 && c.categoryPercent < 60)
    .map((c) => {
      const template = RECOMMENDATIONS[c.name] ?? RECOMMENDATIONS[c.category];
      if (template) return `${c.name}: ${template}`;
      return `${c.name}: Focused development in this area is recommended to bring performance above the 60% threshold.`;
    });

  return {
    categories,
    totalScore: percentage,
    percentage,
    rating,
    recommendations,
  };
}
