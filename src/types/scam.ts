export type AudienceMode = 'student' | 'senior';

export type TargetAudience = 'student' | 'senior' | 'both';

export interface DetectionRule {
  id: string;
  pattern: string;
  isRegex?: boolean;
  weight: number;
  flagLabel: string;
}

export interface ScamCategory {
  id: string;
  name: string;
  shortName: string;
  targetAudience: TargetAudience;
  description: string;
  seniorDescription: string;
  warningSigns: string[];
  exampleMessage: string;
  whatToDo: string[];
  detectionRules: DetectionRule[];
}

export type ScenarioChannel = 'SMS' | 'WhatsApp' | 'Email' | 'Call';

export interface RedFlagHighlight {
  phrase: string;
  explanation: string;
}

export interface PracticeScenario {
  id: string;
  channel: ScenarioChannel;
  sender: string;
  title: string;
  message: string;
  isScam: boolean;
  categoryId: string | null;
  targetAudience: TargetAudience;
  redFlags: RedFlagHighlight[];
  explanation: string;
}

export interface SafetyTip {
  id: string;
  title: string;
  description: string;
  targetAudience: TargetAudience;
}

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface MatchedFlag {
  ruleId: string;
  label: string;
  matchedText: string;
  weight: number;
  categoryId: string;
  categoryName: string;
}

export interface AnalysisResult {
  riskLevel: RiskLevel;
  score: number;
  matchedCategory: ScamCategory | null;
  matchedFlags: MatchedFlag[];
  recommendedActions: string[];
}

export interface UserProgress {
  mode: AudienceMode;
  learnedCategoryIds: string[];
  practiceAnswers: Record<string, { selectedScam: boolean; isCorrect: boolean }>;
  checkerUsageCount: number;
}
