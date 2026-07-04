import { init } from "./search/init";
import { createSearchMarkup } from "./search/render";
import { Search } from "./search/Search";

function main() {
  const nodes = createSearchMarkup();
  document.body.append(nodes.popup);
  init(nodes);
  new Search(nodes);
}

main();
