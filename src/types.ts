export type Language = 'Chinese' | 'English';
export type Style = 'Pop' | 'Rock' | 'Reggae' | 'Classic' | 'All';
export type TabType = 'Guitar' | 'Drum';
export type ScoreType = 'PDF' | 'Image';

export interface Tab {
  id: string;
  title: string;
  artist: string;
  language: Language;
  style: Style;
  type: TabType;
  scoreType: ScoreType;
  pdfUrl: string;
  // Optional song length / tempo: auto-scroll traverses the whole
  // score in about durationSeconds at bpm, adapting speed per song.
  durationSeconds?: number;
  bpm?: number;
  createdAt: string;
  userId: string;
}

export interface Favorite {
  id: string;
  userId: string;
  tabId: string;
  createdAt: string;
}
