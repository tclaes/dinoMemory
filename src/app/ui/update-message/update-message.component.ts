import { Component, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { SwUpdate } from "@angular/service-worker";
import { filter } from "rxjs";
import { ButtonComponent } from "../button/button.component";

/** Tells the player that a newer version was downloaded; the service worker only serves it after a reload. */
@Component({
  selector: "app-update-message",
  imports: [ButtonComponent],
  styleUrl: "./update-message.component.scss",
  template: `
    <div role="status">
      @if (visible()) {
        <div class="message">
          <p>New version available</p>
          <button appButton type="button" (click)="reload()">Reload</button>
          <button appButton variant="icon" type="button" aria-label="Close message" (click)="visible.set(false)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
})
export class UpdateMessageComponent {
  visible = signal(false);

  constructor() {
    inject(SwUpdate)
      .versionUpdates.pipe(
        filter((event) => event.type === "VERSION_READY"),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.visible.set(true));
  }

  reload() {
    location.reload();
  }
}
