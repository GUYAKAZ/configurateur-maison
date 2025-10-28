export interface Option {
  id: string;
  name: string;
  price: number;
  image?: string;
  description?: string;
  previewImage?: string;
  isActive?: boolean;
}

export interface OptionCategory {
  id: string;
  name: string;
  options: Option[];
}

export interface Configuration {
  [categoryId: string]: string; 
}