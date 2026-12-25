import { BreakpointObserver } from "@angular/cdk/layout";
import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, inject, viewChild } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterLink } from "@angular/router";
import { filter, map } from "rxjs";
import { DeckService } from "../../game/playfield/services/deck.service";
import { AuthService } from "../../core/auth/services/auth.service";
import { GlobalService } from "../../game/global/services/global.service";
import { ButtonComponent } from "../../ui/button/button.component";
import { MobileMenuComponent } from "../mobile-menu/mobile-menu.component";

/** Up to this width the controls are in the menu instead of the header. */
const PHONE_QUERY = "(max-width: 640px)";

@Component({
  selector: "app-navigation",
  templateUrl: "./navigation.component.html",
  styleUrls: ["./navigation.component.scss"],
  imports: [ButtonComponent, MobileMenuComponent, NgTemplateOutlet, RouterLink],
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
  menu = viewChild(MobileMenuComponent);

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

  closeMenu() {
    this.menu()?.close();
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
