import { WISHLIST_CONTENTS } from "./Constants";

const listeners = new Set();

const notifyListeners = () => {
  listeners.forEach((listener) => listener());
};

/**
 * Wishlist (favorites) store. Mirrors ShoppingCart: the saved item ids live in
 * localStorage and subscribers are notified whenever the list changes.
 */
export class Wishlist {
  static getWishlistContents() {
    const stored = window.localStorage.getItem(WISHLIST_CONTENTS);
    return stored == null ? [] : JSON.parse(stored);
  }

  static setWishlistContents(newContents) {
    window.localStorage.setItem(WISHLIST_CONTENTS, JSON.stringify(newContents));
    notifyListeners();
  }

  static isItemInWishlist(itemId) {
    return Wishlist.getWishlistContents().includes(itemId);
  }

  static addItem(itemId) {
    const curContents = Wishlist.getWishlistContents();
    if (!curContents.includes(itemId)) {
      Wishlist.setWishlistContents([...curContents, itemId]);
    }
  }

  static removeItem(itemId) {
    const curContents = Wishlist.getWishlistContents();
    if (curContents.includes(itemId)) {
      Wishlist.setWishlistContents(
        curContents.filter((savedId) => savedId !== itemId),
      );
    }
  }

  static toggleItem(itemId) {
    if (Wishlist.isItemInWishlist(itemId)) {
      Wishlist.removeItem(itemId);
    } else {
      Wishlist.addItem(itemId);
    }
  }

  /**
   * Registers a listener called on every change. Returns an unsubscribe function.
   */
  static subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
}
