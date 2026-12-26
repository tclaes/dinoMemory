import { Component, input } from "@angular/core";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "icon";

/** The look of every button, and of links that sit among buttons. The native element keeps its own behavior. */
@Component({
  selector: "button[appButton], a[appButton]",
  template: "<ng-content/>",
  styleUrl: "./button.component.css",
  host: {
    class: "focusable",
    "[attr.data-variant]": "variant()",
  },
})
export class ButtonComponent {
  variant = input<ButtonVariant>("primary");
}
