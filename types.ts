
export type StripePattern = 'horizontal' | 'vertical' | 'slant-left' | 'slant-right' | 'zigzag';
export type IllusionMethod = 'shift' | 'shade';

export interface IllusionSettings {
  text: string;
  headerText: string;
  image: string | null; // base64 string
  mode: 'text' | 'image';
  method: IllusionMethod;
  pattern: StripePattern;
  stripeHeight: number;
  shiftAmount: number; // Used for offset in 'shift' and intensity in 'shade'
  verticalOffset: number; // Vertical position adjustment
  fontSize: number;
  imageScale: number; // New: Scale for images
  is3D: boolean; // Toggle for 3D extrusion effect
  retainColor: boolean; // New: Retain original colors for images or text
  showMask: boolean;
}

export enum Direction {
  HORIZONTAL = 'horizontal',
  VERTICAL = 'vertical'
}
