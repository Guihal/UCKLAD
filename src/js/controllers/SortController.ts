import { Controller, ControllerNodesGetter } from "./controller";
import { NodesType } from "../catalog/getNodes";
import { AllControllers } from "./AllControllers";
import { TemplateEntity } from "../entities/Template";
import { RadioSort } from "../entities/RadioSort";

export class SortController extends Controller {
  key = "Сортировка";

  constructor(
    tElement: HTMLElement,
    allControllers: AllControllers,
    allEntities: TemplateEntity[],
    controllerElementsGetter: ControllerNodesGetter,
    nodes: NodesType,
  ) {
    super(
      tElement,
      allControllers,
      allEntities,
      controllerElementsGetter,
      nodes,
    );
  }

  init() {
    this.createNode();
    this.pushToAllControllers();
    this.fillContent();
    this.syncAll();
  }

  fillContent() {
    const entity = new RadioSort(this.tElement, this, this.allEntities);
    this.entities.push(entity);
  }

  createClear(): void {}

  syncAll(): void {}
}
