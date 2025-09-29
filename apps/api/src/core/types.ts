export type PersonaCard = {
  id: string;
  name: string;
  era?: string;
  domains: string[];
  principles: string[];
  style: { tone: string; formatting?: string[] };
  contrarian_lean?: number;
  risk_profile?: 'measured'|'bold'|'cautious';
  source_ids: string[];
  disclaimers?: string[];
};

export type Chunk = {
  id: string;
  personaId: string;
  sourceId: string;
  text: string;
  vector?: number[];
};

export type MentorAnswer = {
  personaId: string;
  content: string;
  citations: { sourceId: string; lines: [number, number] }[];
};

export type AskRequest = {
  question: string;
  mentorWeights: Record<string, number>;
  boldness?: number;
  horizon?: 'short'|'medium'|'long';
  values?: string[];
};
