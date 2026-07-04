/**
 * Значение фильтра Tilda.
 */
export interface TildaFilterValue {
  value: string;
  count: number;
}

/**
 * Описание фильтра в ответе API.
 */
export interface TildaFilter {
  id: number;
  label: string;
  control: "checkbox" | "range" | "select" | string;
  type: "product" | "option" | "charact" | string;
  name: string;
  min?: string;
  max?: string;
  values?: TildaFilterValue[];
}

/**
 * Объект фильтров в ответе API.
 */
export interface TildaFilters {
  sort: boolean;
  search: boolean;
  filters: TildaFilter[];
}

/**
 * Вариант исполнения товара (Edition).
 */
export interface TildaProductEdition {
  uid: number;
  externalid: string;
  sku: string;
  price: string;
  priceold: string;
  quantity: string;
  img: string;
  pack_x?: number;
  pack_y?: number;
  pack_z?: number;
  pack_m?: string | number;
  [key: string]: any; // Для динамических опций, таких как "Цвет тонировки", "Размер"
}

/**
 * Характеристика товара.
 */
export interface TildaProductCharacteristic {
  title: string;
  value: string;
}

/**
 * Объект товара в списке.
 */
export interface TildaProduct {
  uid: number;
  title: string;
  sku: string;
  text: string;
  mark: string;
  quantity: string;
  portion: number;
  unit: string;
  single: string;
  price: string;
  priceold: string;
  descr: string;
  gallery: string; // JSON строка: "[{"img":"..."}]"
  buttonlink: string;
  buttontarget: string;
  json_options: string; // JSON строка
  sort: number;
  url: string;
  pack_label: string;
  pack_x: number;
  pack_y: number;
  pack_z: number;
  pack_m: number;
  partuids: string; // JSON строка: "[uid1, uid2]"
  brand: string;
  externalid: string;
  editions?: TildaProductEdition[];
  characteristics?: TildaProductCharacteristic[];
}

/**
 * Раздел каталога (Part).
 */
export interface TildaPart {
  uid: number;
  title: string;
  breadcrumbtitle: string;
  recordid: number;
  sort: number;
  hideonpublic: string;
  parentuid: string;
  url: string;
  img: string;
  imgalt: string;
  description: string;
  root: boolean;
  path: string[];
}

/**
 * Значение опции (например, конкретный цвет).
 */
export interface TildaOptionValue {
  id: number;
  value: string;
  color?: string;
}

/**
 * Опция товара (например, "Цвет тонировки").
 */
export interface TildaOption {
  title: string;
  params: {
    view: string;
    hasColor: boolean;
    linkImage: boolean;
  } | any[];
  values: TildaOptionValue[];
}

/**
 * Полный ответ API getproductslist.
 */
export interface TildaGetProductsResponse {
  partuid: number;
  filter: string;
  filters: TildaFilters;
  total: number;
  isElastic: boolean;
  products: TildaProduct[];
  slice: number;
  nextslice: number;
  partlinks: any[];
  parts: TildaPart[];
  options: TildaOption[];
  header: boolean;
  footer: boolean;
  disablepopup: boolean;
}
