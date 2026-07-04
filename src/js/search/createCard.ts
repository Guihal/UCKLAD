import { createElement } from "../utils/createElement";
import { TildaProduct } from "./types";
`
<div
    class="js-product t-store__card t-item t-store__stretch-col t-store__stretch-col_25 t-align_left "
    data-product-inv=""
    data-product-lid="323921618432"
    data-product-uid="323921618432"
    data-product-gen-uid="257660857022"
    data-product-pack-label="lwh"
    data-product-pack-m="0"
    data-product-pack-x="2700"
    data-product-pack-y="1200"
    data-product-pack-z="760"
    data-product-url="http://project20805726.tilda.ws/tables/tproduct/257660857022-stol-nelumbo"
    data-product-part-uid="373219487302"
    data-card-size="small"
>

</div>
`;

function getImage(product: TildaProduct) {
  try {
    const res = JSON.parse(product.gallery) as {
      img: string;
    }[];

    if (res.length !== 0) return res[0].img;
  } catch (er) {}
}

function formatPrice(price: string) {
  const priceN = parseInt(price);
  price = `${priceN}`;
  let priceRevert = "";

  for (let i = price.length - 1; i >= 0; i--) {
    priceRevert += price[i];
  }

  console.log(priceRevert);

  let priceFormattedRevert = "";

  for (let i = 0; i < priceRevert.length; i++) {
    if (i % 3 === 0 && i !== 0) {
      priceFormattedRevert += " " + priceRevert[i];
    } else {
      priceFormattedRevert += priceRevert[i];
    }
  }

  let priceFormatted = "";
  for (let i = priceFormattedRevert.length - 1; i >= 0; i--) {
    priceFormatted += priceFormattedRevert[i];
  }

  return priceFormatted;
}

export function createCard(product: TildaProduct) {
  const image = getImage(product) || "";

  const card = createElement("div", {
    className: "search__card",
    innerHTML: `
    <a
        href="${product.url}"
    >
        <div
            class="search__card-imgwrapper"
            style=""
        >
            <div
                class="search__card-bgimg"
                data-original="${image}"
                style="
                    background-image: url(&quot;${image}&quot;);
                "
            ></div>
        </div>
    </a>
    <div class="search__card-wrap-txt-and-btns">
        <div class="search__card-wrap-txt-and-opts">
            <a
                href="${product.url}"
            >
                <div class="search__card-textwrapper">
                    <div
                        class="search__card-title"
                    >
                    ${product.title}
                    </div>
                    <div
                        class="search__card-price-wrapper"
                    >
                        <div
                            class="search__card-price"
                        >
                            <div
                                class="search__card-price-value"
                                translate="no"
                            >
                                ${formatPrice(product.price)}
                            </div>
                            <div
                                class="search__card-price-currency"
                                translate="no"
                            >
                                р.
                            </div>
                        </div>
                    </div>
                </div>
            </a>
        </div>
    </div>
    `,
  });

  return card;
}
