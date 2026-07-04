export interface ProductGallery {
  img?: string;
  alt?: string;
}

export interface ProductEdition {
  uid?: string;
  externalid?: string;
  sku?: string;
  price?: string;
  priceold?: string;
  quantity?: string;
  img?: string;
  pack_x?: number;
  pack_y?: number;
  pack_z?: number;
  pack_m?: string;
  [key: string]: any;
}

export interface Characteristic {
  title?: string;
  value?: string;
}

export interface Product {
  uid?: number | string;
  rootpartid?: number;
  title?: string;
  brand?: string;
  descr?: string;
  price?: string;
  gallery?: ProductGallery[];
  sort?: number;
  portion?: number;
  newsort?: number;
  mark?: string;
  json_options?: string;
  json_chars?: string;
  externalid?: string;
  pack_label?: string;
  pack_x?: number;
  pack_y?: number;
  pack_z?: number;
  pack_m?: number;
  serverid?: string;
  servertime?: string;
  parentuid?: string;
  editions?: ProductEdition[];
  characteristics?: Characteristic[];
  properties?: any[];
  partuids?: number[];
  url?: string;
}
