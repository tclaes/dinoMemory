import { BreakpointObserver } from "@angular/cdk/layout";
import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, ElementRef, inject, viewChild } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterLink } from "@angular/router";
import { filter, map } from "rxjs";
import { DeckService } from "../../game/playfield/services/deck.service";
import { AuthService } from "../../core/auth/services/auth.service";
import { GlobalService } from "../../game/global/services/global.service";
import { closeTopLayer, supportsTopLayerExit } from "../../ui/top-layer/top-layer";

/** Up to this width the controls are in the menu instead of the header. */
const PHONE_QUERY = "(max-width: 640px)";

@Component({
  selector: "app-navigation",
  templateUrl: "./navigation.component.html",
  styleUrls: ["./navigation.component.scss"],
  imports: [NgTemplateOutlet, RouterLink],
})
export class NavigationComponent {
  deckService = inject(DeckService);
  decks$ = this.deckService.availableDecks;
  deck = this.deckService.selectedDeck;
  #authService = inject(AuthService);
  #router = inject(Router);
  #globalService = inject(GlobalService);
  #breakpointObserver = inject(BreakpointObserver);
  isPhone = toSignal(
    this.#breakpointObserver.observe(PHONE_QUERY).pipe(map(({ matches }) => matches)),
    { requireSync: true },
  );
  menu = viewChild<ElementRef<HTMLDialogElement>>("menu");

  #url = toSignal(
    this.#router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.#router.url },
  );

  /** Name of the deck shown on the game page, or null on any other page. */
  currentDeck = computed(() => {
    const path = this.#url().split(/[?#]/)[0];
    const onGamePage = path === "/" || path.startsWith("/game/");
    return onGamePage ? (this.deck()?.name ?? null) : null;
  });

  openMenu() {
    this.menu()?.nativeElement.showModal();
  }

  closeMenu() {
    const menu = this.menu()?.nativeElement;
    if (!menu) return;
    void closeTopLayer(menu);
  }

  // Esc closes the menu natively; where the exit cannot animate, close it by hand.
  onCancel(event: Event) {
    if (supportsTopLayerExit()) return;
    event.preventDefault();
    this.closeMenu();
  }

  chooseDeck(name: string) {
    this.closeMenu();
    // The router ignores a link to the current URL, so the game page cannot see
    // that the shown deck was chosen again; restart the game here instead.
    if (this.currentDeck() === name) {
      this.#globalService.stopGame();
    }
  }

  async logOut() {
    this.closeMenu();
    await this.#authService.logOut();
  }
}
