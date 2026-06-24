export interface TrackingStats {
  fps: number;
  total_objects: number;
  active_tracks: number;
  class_distribution: Record<string, number>;
}

export interface DetectionResult {
  image: string; // Base64 encoded image
  stats: TrackingStats;
}

export interface AppSettings {
  confidence: number;
  selectedClasses: number[];
}
