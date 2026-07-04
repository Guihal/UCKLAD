import { initTabsAccordion } from "./product/accordion/init";
import { head } from "./product/head";
import { setupPriceAnimation } from "./product/price";
import { initGuihalGallery } from "./product/guihalGallery/index";
import { getDataFromScript } from "./product/getDataFromScript";
import { elementReady } from "./utils/elementReady";
import { openPopup } from "./product/openPopup";

async function product() {
  const product = await elementReady("t-store__prod-snippet__container");

  head(product);
  setupPriceAnimation();

  // Загружаем данные продукта один раз
  const productSnippet = await elementReady("t-store__product-snippet");
  const productData = await getDataFromScript(productSnippet);

  // Инициализируем галерею с данными продукта для фильтрации "Дополнительно:"
  initGuihalGallery(productData?.gallery);

  // Инициализируем аккордионы с данными продукта
  initTabsAccordion(productData);

  openPopup(product);
}

product();
