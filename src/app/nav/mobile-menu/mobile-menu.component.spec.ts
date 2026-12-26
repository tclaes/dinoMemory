import {beforeEach, describe, expect, it} from 'vitest';
import {render, screen} from '@testing-library/angular';
import {MobileMenuComponent} from './mobile-menu.component';

describe('MobileMenuComponent', () => {
  const menuIsOpen = () => screen.queryByRole('dialog', {name: 'Menu'}) !== null;

  beforeEach(async () => {
    await render('<app-mobile-menu><a href="/user">Your profile</a></app-mobile-menu>', {imports: [MobileMenuComponent]});
  });

  it('shows its content only once the menu is opened', () => {
    expect(menuIsOpen()).toBe(false);
    expect(screen.queryByRole('link')).toBeNull();

    screen.getByRole('button', {name: 'Menu'}).click();

    expect(menuIsOpen()).toBe(true);
    expect(screen.getByRole('link', {name: 'Your profile'})).toBeTruthy();
  });

  it('closes with the close button', () => {
    screen.getByRole('button', {name: 'Menu'}).click();

    screen.getByRole('button', {name: 'Close menu'}).click();

    expect(menuIsOpen()).toBe(false);
  });

  it('closes by hand on Esc where the browser cannot animate the exit', () => {
    screen.getByRole('button', {name: 'Menu'}).click();
    const cancel = new Event('cancel', {cancelable: true});

    screen.getByRole('dialog').dispatchEvent(cancel);

    expect(cancel.defaultPrevented).toBe(true);
    expect(menuIsOpen()).toBe(false);
  });
});
