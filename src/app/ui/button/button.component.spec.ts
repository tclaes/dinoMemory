import { Component, signal } from "@angular/core";
import { render, screen } from "@testing-library/angular";
import { describe, expect, it, vi } from "vitest";

import { ButtonComponent, ButtonVariant } from "./button.component";

describe("ButtonComponent", () => {
  it("is a primary button by default", async () => {
    await render(`<button appButton>Play</button>`, { imports: [ButtonComponent] });

    expect(screen.getByRole("button", { name: "Play" }).dataset["variant"]).toBe("primary");
  });

  it.each<ButtonVariant>(["primary", "secondary", "ghost", "icon"])("marks the %s variant for its styles", async (variant) => {
    await render(`<button appButton [variant]="variant">Play</button>`, {
      imports: [ButtonComponent],
      componentProperties: { variant },
    });

    expect(screen.getByRole("button", { name: "Play" }).dataset["variant"]).toBe(variant);
  });

  it("keeps the native type, label and focus ring", async () => {
    await render(`<button appButton variant="icon" type="submit" aria-label="Close"></button>`, {
      imports: [ButtonComponent],
    });

    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Close" });
    expect(button.type).toBe("submit");
    expect(button.classList).toContain("focusable");
  });

  it("gives a link the same look", async () => {
    await render(`<a appButton variant="ghost" href="/user">Profile</a>`, { imports: [ButtonComponent] });

    expect(screen.getByRole("link", { name: "Profile" }).dataset["variant"]).toBe("ghost");
  });

  it("does not react to clicks while it is disabled", async () => {
    const play = vi.fn();
    const disabled = signal(true);

    @Component({
      imports: [ButtonComponent],
      template: `<button appButton [disabled]="disabled()" (click)="play()">Play</button>`,
    })
    class HostComponent {
      disabled = disabled;
      play = play;
    }
    const { fixture } = await render(HostComponent);
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Play" });

    button.click();
    expect(button.disabled).toBe(true);
    expect(play).not.toHaveBeenCalled();

    disabled.set(false);
    fixture.detectChanges();
    button.click();
    expect(play).toHaveBeenCalledTimes(1);
  });
});
