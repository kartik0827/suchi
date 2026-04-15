export type VaultDocument = {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'txt' | 'csv';
  pages: number;
  chunksIndexed: number;
};

export const vaultDocs: Record<string, VaultDocument[]> = {
  financial: [
    { id: 'f1', name: 'Q3_Earnings_Report_2026.pdf', type: 'pdf', pages: 42, chunksIndexed: 1247 },
    { id: 'f2', name: 'Revenue_Projections_FY26.csv', type: 'csv', pages: 1, chunksIndexed: 15 },
  ],
  legal: [
    { id: 'l1', name: 'MSA_AcmeCorp_Final.doc', type: 'doc', pages: 18, chunksIndexed: 320 },
    { id: 'l2', name: 'IP_Assignment_Terms.pdf', type: 'pdf', pages: 5, chunksIndexed: 88 },
  ],
  clinical: [
    { id: 'c1', name: 'Trial_Results_Phase3_TX90.pdf', type: 'pdf', pages: 112, chunksIndexed: 4050 },
    { id: 'c2', name: 'Adverse_Events_Summary.pdf', type: 'pdf', pages: 14, chunksIndexed: 210 },
  ],
};
