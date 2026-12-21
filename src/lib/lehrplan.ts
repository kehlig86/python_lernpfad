import roh from '../../lessons/lehrplan.json';

export interface PlanLektion {
  id: string;
  titel: string;
  fuehrt_ein: string[];
}

export interface PlanBlock {
  stufe: number;
  block: number;
  titel: string;
  lektionen: PlanLektion[];
}

export const lehrplan = roh as { konzepte: Record<string, string>; bloecke: PlanBlock[] };
