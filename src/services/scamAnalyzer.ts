import scamsData from '../data/scams.json';
import scenariosData from '../data/scenarios.json';
import safetyTipsData from '../data/safetyTips.json';
import type {
  AnalysisResult,
  MatchedFlag,
  PracticeScenario,
  RiskLevel,
  SafetyTip,
  ScamCategory,
} from '../types/scam';

export const SCAM_CATEGORIES: ScamCategory[] = scamsData as ScamCategory[];
export const PRACTICE_SCENARIOS: PracticeScenario[] = scenariosData as PracticeScenario[];
export const SAFETY_TIPS: SafetyTip[] = safetyTipsData as SafetyTip[];

/**
 * Analyzes a pasted message or URL entirely on-device using the shared
 * scam taxonomy and weighted detection rules.
 */
export function analyzeMessage(input: string): AnalysisResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      riskLevel: 'Low',
      score: 0,
      matchedCategory: null,
      matchedFlags: [],
      recommendedActions: [
        'Paste a suspicious SMS, WhatsApp message, email, or link above to check it.',
      ],
    };
  }

  const matchedFlags: MatchedFlag[] = [];
  const categoryScores: Record<string, number> = {};

  for (const category of SCAM_CATEGORIES) {
    for (const rule of category.detectionRules) {
      let matchedText: string | null = null;

      if (rule.isRegex) {
        const regex = new RegExp(rule.pattern, 'i');
        const match = trimmed.match(regex);
        if (match) {
          matchedText = match[0];
        }
      } else {
        const idx = trimmed.toLowerCase().indexOf(rule.pattern.toLowerCase());
        if (idx !== -1) {
          matchedText = trimmed.slice(idx, idx + rule.pattern.length);
        }
      }

      if (matchedText) {
        matchedFlags.push({
          ruleId: rule.id,
          label: rule.flagLabel,
          matchedText,
          weight: rule.weight,
          categoryId: category.id,
          categoryName: category.name,
        });
        categoryScores[category.id] = (categoryScores[category.id] || 0) + rule.weight;
      }
    }
  }

  const totalScore = Math.min(
    100,
    matchedFlags.reduce((sum, flag) => sum + flag.weight, 0)
  );

  let topCategory: ScamCategory | null = null;
  let topScore = 0;
  for (const [catId, score] of Object.entries(categoryScores)) {
    if (score > topScore) {
      topScore = score;
      topCategory = SCAM_CATEGORIES.find((c) => c.id === catId) || null;
    }
  }

  let riskLevel: RiskLevel = 'Low';
  if (totalScore >= 55) {
    riskLevel = 'High';
  } else if (totalScore >= 25) {
    riskLevel = 'Medium';
  }

  const recommendedActions = topCategory
    ? topCategory.whatToDo
    : [
        'Verify the sender through an official app or website before taking any action.',
        'Never share OTPs, UPI PINs, or passwords with anyone.',
        'If you feel pressured or unsure, call 1930 or ask a trusted family member.',
      ];

  return {
    riskLevel,
    score: totalScore,
    matchedCategory: topCategory,
    matchedFlags,
    recommendedActions,
  };
}
