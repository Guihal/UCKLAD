import { AllControllers } from "./AllControllers";
import { Controller } from "./controller";

export class BarController extends Controller {
  moveToPlace(): void {
    this.nodes.navBar.navBarLeftWrapper.append(this.node);
  }
}
