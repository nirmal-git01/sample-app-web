import { Wishlist } from "../wishlist";

describe("Wishlist", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts empty", () => {
    expect(Wishlist.getWishlistContents()).toEqual([]);
    expect(Wishlist.isItemInWishlist(1)).toBe(false);
  });

  it("adds an item once and ignores duplicates", () => {
    Wishlist.addItem(1);
    Wishlist.addItem(1);
    expect(Wishlist.getWishlistContents()).toEqual([1]);
    expect(Wishlist.isItemInWishlist(1)).toBe(true);
  });

  it("removes an item and ignores items that are not saved", () => {
    Wishlist.addItem(1);
    Wishlist.addItem(2);
    Wishlist.removeItem(1);
    Wishlist.removeItem(99);
    expect(Wishlist.getWishlistContents()).toEqual([2]);
  });

  it("toggles an item on and off", () => {
    Wishlist.toggleItem(3);
    expect(Wishlist.isItemInWishlist(3)).toBe(true);
    Wishlist.toggleItem(3);
    expect(Wishlist.isItemInWishlist(3)).toBe(false);
  });

  it("notifies subscribers on change and stops after unsubscribe", () => {
    const listener = jest.fn();
    const unsubscribe = Wishlist.subscribe(listener);

    Wishlist.addItem(1);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    Wishlist.addItem(2);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
