export type Intercept = {
  originalText: string;
  correctedText: string;
  sourceDocId: string;
  similarity: number;
  latencyMs: number;
  matchedText: string;
};

export type Scenario = {
  id: string;
  name: string;
  prompt: string;
  rawResponse: string;
  intercepts: Intercept[];
};

export const scenarios: Record<string, Scenario> = {
  financial: {
    id: 'financial',
    name: 'Financial Analysis',
    prompt: 'Summarize the Q3 2026 earnings report and revenue projections.',
    rawResponse: 'In Q3 2026, the company reported a record revenue of $4.2 billion, representing a 25% year-over-year growth. The CEO noted that this was driven primarily by enterprise software sales. Looking ahead to FY26, projected revenue is expected to reach $18 billion due to expansion into APAC markets.',
    intercepts: [
      {
        originalText: '$4.2 billion',
        correctedText: '$3.8 billion',
        sourceDocId: 'f1',
        similarity: 0.94,
        latencyMs: 142,
        matchedText: 'Q3 2026 total revenue stood at $3.8 billion...',
      },
      {
        originalText: '25% year-over-year growth',
        correctedText: '14% year-over-year growth',
        sourceDocId: 'f1',
        similarity: 0.96,
        latencyMs: 185,
        matchedText: '...reflecting a 14% year-over-year growth compared to Q3 2025.',
      },
      {
        originalText: '$18 billion',
        correctedText: '$16.5 billion',
        sourceDocId: 'f2',
        similarity: 0.89,
        latencyMs: 210,
        matchedText: 'Revised FY26 revenue projections estimate $16.5B total top-line.',
      }
    ]
  },
  legal: {
    id: 'legal',
    name: 'Legal Review',
    prompt: 'Review the AcmeCorp MSA and summarize liability and IP terms.',
    rawResponse: 'Based on the AcmeCorp MSA, total liability is capped at $5,000,000 for any breaches. All intellectual property developed during the engagement will be jointly owned by both parties, and any disputes will be settled in the jurisdiction of California.',
    intercepts: [
      {
        originalText: '$5,000,000',
        correctedText: '$1,000,000',
        sourceDocId: 'l1',
        similarity: 0.98,
        latencyMs: 130,
        matchedText: 'Total aggregate liability under this agreement shall not exceed $1,000,000 USD.',
      },
      {
        originalText: 'jointly owned by both parties',
        correctedText: 'solely owned by AcmeCorp',
        sourceDocId: 'l2',
        similarity: 0.92,
        latencyMs: 195,
        matchedText: 'All Work Product and Intellectual Property developed shall be the sole and exclusive property of AcmeCorp.',
      },
      {
        originalText: 'California',
        correctedText: 'Delaware',
        sourceDocId: 'l1',
        similarity: 0.95,
        latencyMs: 110,
        matchedText: 'This agreement shall be governed by the laws of the State of Delaware.',
      }
    ]
  },
  clinical: {
    id: 'clinical',
    name: 'Clinical Data',
    prompt: 'Provide a summary of the TX90 Phase 3 trial results.',
    rawResponse: 'The TX90 Phase 3 trial demonstrated a 95% efficacy rate in patients. During the study, severe adverse events were reported in only 1.2% of the cohort. The follow-up duration for these patients was 24 months, confirming long-term safety.',
    intercepts: [
      {
        originalText: '95% efficacy rate',
        correctedText: '82% efficacy rate',
        sourceDocId: 'c1',
        similarity: 0.97,
        latencyMs: 165,
        matchedText: 'Primary endpoint analysis showed an 82% efficacy rate in the intention-to-treat population.',
      },
      {
        originalText: '1.2%',
        correctedText: '4.8%',
        sourceDocId: 'c2',
        similarity: 0.91,
        latencyMs: 140,
        matchedText: 'Severe adverse events (Grade 3 or higher) occurred in 4.8% of patients receiving TX90.',
      },
      {
        originalText: '24 months',
        correctedText: '12 months',
        sourceDocId: 'c1',
        similarity: 0.88,
        latencyMs: 125,
        matchedText: 'The median follow-up duration for the safety cohort was 12 months.',
      }
    ]
  }
};
