import { ChangeDetectionStrategy, Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { UpdateMessageComponent } from "./ui/update-message/update-message.component";

@Component({
  selector: "app-main",
  templateUrl: "./app.component.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterOutlet, UpdateMessageComponent],
})
export class AppComponent {}
