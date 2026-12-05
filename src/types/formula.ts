export type SectionId = 'mechanics' | 'mkt' | 'electrodynamics' | 'quantum';

export type TopicId =
  | 'kinematics'
  | 'dynamics'
  | 'statics'
  | 'conservation'
  | 'mech_waves'
  | 'mkt_basics'
  | 'thermodynamics'
  | 'electrostatics'
  | 'dc_current'
  | 'magnetism'
  | 'em_waves'
  | 'optics'
  | 'sto'
  | 'quantum_photo'
  | 'nuclear';

export interface VariableDesc {
  symbol: string;
  meaning: string;
  unit?: string;
}

export interface FormulaItem {
  id: string;
  sectionId: SectionId;
  topicId: TopicId;
  codifierCode: string;
  title: string;
  latex: string;
  altLatex?: string;
  variables: VariableDesc[];
  note?: string;
}

export interface TopicInfo {
  id: TopicId;
  sectionId: SectionId;
  code: string;
  title: string;
  shortTitle: string;
}

export interface SectionInfo {
  id: SectionId;
  code: string;
  title: string;
  shortTitle: string;
  accent: string;
}

export type AppMode = 'topics' | 'topic-cards' | 'all-cards' | 'all-list' | 'dictation' | 'statements';
