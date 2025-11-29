export interface SimulationState {
  focalLength: number; // Distance f
  objectDistance: number; // Distance u (stored as positive value relative to lens center)
  objectHeight: number; // Height h
}

export interface Point {
  x: number;
  y: number;
}

export enum ImageType {
  REAL = '实像',
  VIRTUAL = '虚像',
}

export enum ImageOrientation {
  INVERTED = '倒立',
  UPRIGHT = '正立',
}

export enum ImageSize {
  MAGNIFIED = '放大',
  DIMINISHED = '缩小',
  SAME = '等大',
}