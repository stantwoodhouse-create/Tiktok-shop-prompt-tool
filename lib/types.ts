export interface ScrapedMeta {
  title: string;
  description: string;
  image: string;
  raw: string;
}

export interface VideoInput {
  url: string;
  description: string;
  notes: string;
}

export interface ProductInput {
  url: string;
  name: string;
  sellingPoints: string;
}

export interface Variation {
  label: string;
  differenceSummary: string;
  imagePrompt: string;
  videoPrompt: string;
  hook: string;
  caption: string;
}

export interface GenerateResponse {
  videoAnalysis: {
    style: string;
    setting: string;
    lighting: string;
    movement: string;
    hookStructure: string;
    captionStructure: string;
  };
  productSummary: string;
  variations: Variation[];
}
