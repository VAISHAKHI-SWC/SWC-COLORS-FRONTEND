// export interface GetAllColorsRoot {
//   success: boolean;
//   message: string;
//   data: GetAllColorsDaum[];
// }

// export interface GetAllColorsDaum {
//   rgb?: Rgb;
//   _id: string;
//   hex: string;
//   name?: string;
//   luminance?: number;
//   requestedHex?: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   createdAt: string;
//   updatedAt: string;
//   __v: number;
// }

// export interface Rgb {
//   r: number;
//   g: number;
//   b: number;
// }

// export interface GetAllColorsRoot {
//   success: boolean;
//   message: string;
//   data: GetAllColorsDaum[];
// }

// export interface GetAllColorsDaum {
//   rgb?: Rgb;
//   _id: string;
//   hex: string;
//   name?: string;
//   luminance?: number;
//   requestedHex?: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   createdAt: string;
//   updatedAt: string;
//   __v: number;
//   variants: string[];
// }

// export interface Rgb {
//   r: number;
//   g: number;
//   b: number;
// }

export interface GetAllColorsRoot {
  gradientCSS: string;
  colors: string[];
  success: boolean;
  message: string;
  total: number;
  data: GetAllColorsDaum[];
}

export interface GetAllColorsDaum {
  name: string;
  theme: string;
  group: string;
  hex: string;
  isActive: boolean;
  isDeleted: boolean;
  _id: string;
  __v: number;
  createdAt: string;
  updatedAt: string;
}
