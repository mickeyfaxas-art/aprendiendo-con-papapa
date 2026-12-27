export type LearnerId = 'tomas' | 'manuel' | 'gonzalo';
export type ParentId = 'mikey' | 'maria-virginia';
export type ProfileId = LearnerId | ParentId | 'papapa';
export type TargetLearner = LearnerId | 'duo-gm';

export interface FamilyProfile {
  id: ProfileId;
  name: string;
  roleTitle: string;
  subtitle: string;
  age?: number;
  category: 'learner' | 'parent' | 'mentor';
  avatar: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  accentPill: string;
  badgeColor: string;
  childrenIds?: LearnerId[];
  companionNote: string;
}

export interface LearnerProgress {
  id?: string;
  ownerId: string;
  sharedEmails: string[];
  learnerId: LearnerId;
  moduleId: string;
  completedStations: string[];
  checkpoint1Score: number;
  finalScore: number;
  totalStars: number;
  badges: string[];
  misconceptionsCleared: string[];
  updatedAt: string;
}

export interface NotebookEntry {
  id?: string;
  ownerId: string;
  sharedEmails: string[];
  learnerId: LearnerId;
  stationId: string;
  title: string;
  prediction: string;
  outcome: 'worked' | 'did_not_work';
  reflection: string;
  circuitSummary: string;
  createdAt: string;
}

export interface HomeMissionRecord {
  id?: string;
  ownerId: string;
  sharedEmails: string[];
  missionKey: string;
  learnerId: TargetLearner;
  completedBy: ParentId | 'papapa';
  notes: string;
  completedAt: string;
}

export interface WeeklyMission {
  id?: string;
  ownerId: string;
  sharedEmails: string[];
  targetLearner: TargetLearner;
  title: string;
  instructions: string;
  stationId: string;
  status: 'active' | 'done';
  createdAt: string;
  updatedAt: string;
}

export interface HomeMissionGuide {
  key: string;
  stationRef: string;
  title: string;
  duration: string;
  materials: string[];
  steps: string[];
  conversationQuestion: string;
  safetyTip: string;
}

export type ViewRoute =
  | { name: 'selector' }
  | { name: 'learner-hub'; learnerId: LearnerId }
  | { name: 'capsule'; learnerId: LearnerId; stationId: string }
  | { name: 'sandbox'; learnerId: LearnerId; preset?: string }
  | { name: 'parent-dashboard'; parentId: ParentId }
  | { name: 'papapa-corner' };
