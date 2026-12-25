import { SwUpdate, VersionEvent } from "@angular/service-worker";
import { fireEvent, render, screen } from "@testing-library/angular";
import { Subject } from "rxjs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { UpdateMessageComponent } from "./update-message.component";

describe("UpdateMessageComponent", () => {
  let versionUpdates: Subject<VersionEvent>;

  const versionReady = (hash: string): VersionEvent => ({
    type: "VERSION_READY",
    currentVersion: { hash: "old" },
    latestVersion: { hash },
  });

  const emit = async (event: VersionEvent) => {
    const { fixture } = await render(UpdateMessageComponent, {
      providers: [{ provide: SwUpdate, useValue: { versionUpdates } }],
    });
    versionUpdates.next(event);
    fixture.detectChanges();
    return fixture;
  };

  beforeEach(() => {
    versionUpdates = new Subject();
  });

  afterEach(() => vi.unstubAllGlobals());

  it("stays hidden while a new version is still downloading", async () => {
    await emit({ type: "VERSION_DETECTED", version: { hash: "new" } });

    expect(screen.queryByText("New version available")).toBeNull();
  });

  it("reloads the page on request once a new version is ready", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });
    await emit(versionReady("new"));

    expect(screen.getByRole("status").textContent).toContain("New version available");
    fireEvent.click(screen.getByRole("button", { name: "Reload" }));

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("can be closed, and returns for the next version", async () => {
    const fixture = await emit(versionReady("new"));

    fireEvent.click(screen.getByRole("button", { name: "Close message" }));
    fixture.detectChanges();
    expect(screen.queryByText("New version available")).toBeNull();

    versionUpdates.next(versionReady("newer"));
    fixture.detectChanges();
    expect(screen.getByText("New version available")).toBeTruthy();
  });
});
