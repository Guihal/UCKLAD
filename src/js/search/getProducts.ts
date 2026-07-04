import { TildaGetProductsResponse } from "./types";

/**
 * Тип параметров для запроса списка товаров Tilda API.
 */
export interface GetProductsParams {
  storepartuid?: string;
  recid?: string;
  c?: number;
  getparts?: boolean;
  getoptions?: boolean;
  slice?: number;
  size?: number;
  /** Поисковый запрос */
  query?: string;
  /** AbortController для отмены запроса */
  abortController?: AbortController;
}

/**
 * Выполняет GET-запрос к API Tilda для получения списка товаров.
 *
 * @param params - Объект с параметрами запроса.
 * @returns Promise с данными о товарах.
 */
export async function getProducts(
  params: GetProductsParams = {},
): Promise<TildaGetProductsResponse> {
  const { query, storepartuid, abortController } = params;

  const recid = "1904000201";
  const c = Date.now();
  const url = new URL("https://store.tildaapi.com/api/getproductslist/");

  url.searchParams.set(
    "storepartuid",
    storepartuid ? storepartuid : "504672645012",
  );
  url.searchParams.set("recid", recid);
  url.searchParams.set("c", String(c));

  if (query) url.searchParams.set("filters[query]", query);

  try {
    const response = await fetch(url.toString(), {
      signal: abortController?.signal,
    });

    if (!response.ok) {
      throw new Error(
        `Ошибка при получении товаров: ${response.status} ${response.statusText}`,
      );
    }

    return await response.json();
  } catch (error) {
    console.error("Ошибка в getProducts:", error);
    throw error;
  }
}
