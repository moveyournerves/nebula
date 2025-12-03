export interface ParticleConfig {
  color1: string;
  color2: string;
  speed: number;
  noiseStrength: number;
  particleCount: number;
  pointSize: number;
  dispersion: number;
  description?: string;
}

export const DEFAULT_CONFIG: ParticleConfig = {
  color1: '#00ffff',
  color2: '#ff00ff',
  speed: 0.5,
  noiseStrength: 1.0,
  particleCount: 8000,
  pointSize: 2.0,
  dispersion: 5.0,
  description: "Default Nebula"
};

export enum LoadingState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS'
}
