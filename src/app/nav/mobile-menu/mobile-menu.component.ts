import { Component, ElementRef, viewChild } from "@angular/core";
import { ButtonComponent } from "../../ui/button/button.component";
import { closeTopLayer, supportsTopLayerExit } from "../../ui/top-layer/top-layer";

/** Menu button with a full-screen menu that shows the projected controls. */
@Component({
  selector: "app-mobile-menu",
  templateUrl: "./mobile-menu.component.html",
  styleUrls: ["./mobile-menu.component.scss"],
  imports: [ButtonComponent],
})
export class MobileMenuComponent {
  menu = viewChild.required<ElementRef<HTMLDialogElement>>("menu");

  open() {
    this.menu().nativeElement.showModal();
  }

  close() {
    void closeTopLayer(this.menu().nativeElement);
  }

  // Esc closes the menu natively; where the exit cannot animate, close it by hand.
  onCancel(event: Event) {
    if (supportsTopLayerExit()) return;
    event.preventDefault();
    this.close();
  }
}
