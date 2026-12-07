// Contract between the scheduled Claude task (writer) and this app (reader).
// The task commits this shape as digest.json on the 'digest-data' branch.

export interface DigestItem {
  headline: string;
  takeaway: string; // one sentence: why it matters / what to try
  url: string;
  source: string; // publication or author name
  published: string; // local 'YYYY-MM-DD'
}

export interface DigestTopic {
  id: string; // 'metro-coalitions' | 'ai-coding'
  title: string;
  items: DigestItem[]; // empty on a quiet day
  quietSince?: string; // 'YYYY-MM-DD' of the last development, set when items is empty
}

export interface DigestEdition {
  date: string; // 'YYYY-MM-DD' (SAST)
  generatedAt: string; // ISO timestamp
  topics: DigestTopic[];
}

export interface DigestFile {
  version: 1;
  editions: DigestEdition[]; // newest first, at most 7
}
