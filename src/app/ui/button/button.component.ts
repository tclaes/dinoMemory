import { Component, input } from "@angular/core";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "icon";

/** The look of every button in the app. The element stays a native button, so `type` and `disabled` work as usual. */
@Component({
  selector: "button[appButton]",
  template: "<ng-content/>",
  styleUrl: "./button.component.scss",
  host: {
    class: "focusable",
    "[attr.data-variant]": "variant()",
  },
})
export class ButtonComponent {
  variant = input<ButtonVariant>("primary");
}
