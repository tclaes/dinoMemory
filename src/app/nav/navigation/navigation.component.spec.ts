import {describe, expect, it, vi} from 'vitest';
import {Component, signal} from '@angular/core';
import {Router} from '@angular/router';
import {TestBed} from '@angular/core/testing';
import {BreakpointObserver} from '@angular/cdk/layout';
import {BehaviorSubject, of} from 'rxjs';
import {render, screen} from '@testing-library/angular';
import {NavigationComponent} from './navigation.component';
import {AuthService} from '../../core/auth/services/auth.service';
import {DeckService} from '../../game/playfield/services/deck.service';
import {GlobalService} from '../../game/global/services/global.service';

@Component({template: ''})
class EmptyPageComponent {}

const routes = [
  {path: '', component: EmptyPageComponent},
  {path: 'game/:deck', component: EmptyPageComponent},
  {path: 'user', component: EmptyPageComponent},
];

const authService = {
  User: of(null),
  logOut: () => {},
};

const decks = [{name: 'dinos'}, {name: 'alfabet'}];

const renderNav = async ({url = '/', selected = 'dinos', logOut = authService.logOut, stopGame = vi.fn(), phone = new BehaviorSubject({matches: false})} = {}) => {
  const result = await render(NavigationComponent, {
    routes,
    providers: [
      {provide: AuthService, useValue: {...authService, logOut}},
      {provide: DeckService, useValue: {availableDecks: signal(decks), selectedDeck: signal({name: selected})}},
      {provide: GlobalService, useValue: {stopGame}},
      {provide: BreakpointObserver, useValue: {observe: () => phone}},
    ],
  });
  await result.navigate(url);
  result.fixture.detectChanges();
  return result;
};

describe('NavigationComponent', () => {
  it('should render the deck navigation', async () => {
    await renderNav();

    expect(screen.getByRole('navigation', {name: /choose a card set/i})).toBeTruthy();
  });

  it('renders every deck as a link to its game address', async () => {
    await renderNav();

    expect(screen.getByRole('link', {name: 'dinos'}).getAttribute('href')).toBe('/game/dinos');
    expect(screen.getByRole('link', {name: 'alfabet'}).getAttribute('href')).toBe('/game/alfabet');
    expect(screen.queryByRole('button', {name: 'dinos'})).toBeNull();
    expect(screen.queryByRole('button', {name: 'alfabet'})).toBeNull();
  });

  it('opens the game with the chosen deck', async () => {
    await renderNav({url: '/user'});

    screen.getByRole('link', {name: 'alfabet'}).click();

    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/game/alfabet'));
  });

  it('marks only the shown deck as the current page', async () => {
    await renderNav({url: '/game/alfabet', selected: 'alfabet'});

    expect(screen.getByRole('link', {name: 'alfabet'}).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', {name: 'dinos'}).hasAttribute('aria-current')).toBe(false);
  });

  it('marks the default deck as current on the start page', async () => {
    await renderNav({url: '/'});

    expect(screen.getByRole('link', {name: 'dinos'}).getAttribute('aria-current')).toBe('page');
  });

  it('marks no deck as current on the profile page', async () => {
    await renderNav({url: '/user'});

    expect(screen.getByRole('link', {name: 'dinos'}).hasAttribute('aria-current')).toBe(false);
    expect(screen.getByRole('link', {name: 'alfabet'}).hasAttribute('aria-current')).toBe(false);
  });

  it('restarts the game when the shown deck is chosen again', async () => {
    const stopGame = vi.fn();
    await renderNav({url: '/game/alfabet', selected: 'alfabet', stopGame});

    screen.getByRole('link', {name: 'alfabet'}).click();

    expect(stopGame).toHaveBeenCalled();
  });

  it('leaves restarting to the game page when another deck is chosen', async () => {
    const stopGame = vi.fn();
    await renderNav({url: '/game/alfabet', selected: 'alfabet', stopGame});

    screen.getByRole('link', {name: 'dinos'}).click();

    expect(stopGame).not.toHaveBeenCalled();
  });

  it('should link to the profile page', async () => {
    await renderNav();

    expect(screen.getByRole('link', {name: /your profile/i}).getAttribute('href')).toBe('/user');
  });

  it('should logout when user clicks logout button', async () => {
    const logOut = vi.fn();
    await renderNav({logOut});

    screen.getByRole('button', {name: /bye!/i}).click();

    expect(logOut).toHaveBeenCalled();
  });

  it('shows no menu button on a wide screen', async () => {
    await renderNav();

    expect(screen.queryByRole('button', {name: 'Menu'})).toBeNull();
  });

  describe('on a phone', () => {
    const renderPhoneNav = async (options: Parameters<typeof renderNav>[0] = {}) => {
      const phone = new BehaviorSubject({matches: true});
      return {...await renderNav({phone, ...options}), phone};
    };
    const openMenu = () => screen.getByRole('button', {name: 'Menu'}).click();
    const menuIsOpen = () => screen.queryByRole('dialog', {name: 'Menu'}) !== null;

    it('shows only the menu button until the menu is opened', async () => {
      await renderPhoneNav();

      expect(screen.getAllByRole('button').map(button => button.getAttribute('aria-label'))).toEqual(['Menu']);
      expect(screen.queryByRole('link')).toBeNull();
      expect(screen.queryByRole('navigation')).toBeNull();
    });

    it('shows the decks, the profile and "Bye!" once in the opened menu', async () => {
      await renderPhoneNav();

      openMenu();

      expect(menuIsOpen()).toBe(true);
      expect(screen.getAllByRole('navigation', {name: /choose a card set/i})).toHaveLength(1);
      expect(screen.getAllByRole('link').map(link => link.getAttribute('href')))
        .toEqual(['/game/dinos', '/game/alfabet', '/user']);
      expect(screen.getAllByRole('listitem')).toHaveLength(decks.length);
      expect(screen.getByRole('button', {name: 'Bye!'})).toBeTruthy();
    });

    it('closes with the close button and leaves the game alone', async () => {
      const stopGame = vi.fn();
      await renderPhoneNav({stopGame});
      openMenu();

      screen.getByRole('button', {name: 'Close menu'}).click();

      expect(menuIsOpen()).toBe(false);
      expect(stopGame).not.toHaveBeenCalled();
    });

    it('closes by hand on Esc where the browser cannot animate the exit', async () => {
      await renderPhoneNav();
      openMenu();
      const cancel = new Event('cancel', {cancelable: true});

      screen.getByRole('dialog').dispatchEvent(cancel);

      expect(cancel.defaultPrevented).toBe(true);
      expect(menuIsOpen()).toBe(false);
    });

    it('closes and opens the chosen deck', async () => {
      await renderPhoneNav();
      openMenu();

      screen.getByRole('link', {name: 'alfabet'}).click();

      expect(menuIsOpen()).toBe(false);
      await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/game/alfabet'));
    });

    it('closes and restarts the game when the shown deck is chosen again', async () => {
      const stopGame = vi.fn();
      await renderPhoneNav({url: '/game/alfabet', selected: 'alfabet', stopGame});
      openMenu();

      screen.getByRole('link', {name: 'alfabet'}).click();

      expect(menuIsOpen()).toBe(false);
      expect(stopGame).toHaveBeenCalledTimes(1);
    });

    it('closes and opens the profile page', async () => {
      await renderPhoneNav();
      openMenu();

      screen.getByRole('link', {name: 'Your profile'}).click();

      expect(menuIsOpen()).toBe(false);
      await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/user'));
    });

    it('closes and signs out', async () => {
      const logOut = vi.fn();
      await renderPhoneNav({logOut});
      openMenu();

      screen.getByRole('button', {name: 'Bye!'}).click();

      expect(menuIsOpen()).toBe(false);
      expect(logOut).toHaveBeenCalledTimes(1);
    });

    it('drops the menu on a wider screen and keeps it closed when the screen narrows again', async () => {
      const {phone, fixture} = await renderPhoneNav();
      openMenu();

      phone.next({matches: false});
      fixture.detectChanges();
      expect(menuIsOpen()).toBe(false);
      expect(screen.getByRole('navigation', {name: /choose a card set/i})).toBeTruthy();

      phone.next({matches: true});
      fixture.detectChanges();
      expect(menuIsOpen()).toBe(false);
      expect(screen.getByRole('button', {name: 'Menu'})).toBeTruthy();
    });
  });
});
