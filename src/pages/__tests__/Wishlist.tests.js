import React from "react";
import { render, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import WishlistPage from "../Wishlist";
import { Wishlist } from "../../utils/wishlist";
import { ShoppingCart } from "../../utils/shopping-cart";

let props;

function renderWishlist() {
  return render(
    <MemoryRouter>
      <WishlistPage.WrappedComponent {...props} />
    </MemoryRouter>,
  );
}

describe("Wishlist page", () => {
  beforeEach(() => {
    window.localStorage.clear();
    props = { history: { push: jest.fn() } };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("shows an empty state with a link back to the inventory", () => {
    const { getByTestId, queryByTestId } = renderWishlist();
    expect(getByTestId("wishlist-empty")).toBeInTheDocument();
    expect(queryByTestId("wishlist-list")).toBeNull();

    fireEvent.click(getByTestId("wishlist-continue-shopping"));
    expect(props.history.push).toHaveBeenCalledWith("/inventory.html");
  });

  it("lists the saved items with their details", () => {
    Wishlist.addItem(0);
    const { getAllByTestId, getByTestId } = renderWishlist();
    expect(getAllByTestId("wishlist-item")).toHaveLength(1);
    expect(getByTestId("wishlist-item-name")).toHaveTextContent(
      "Sauce Labs Bike Light",
    );
    expect(getByTestId("wishlist-item-price")).toHaveTextContent("9.99");
  });

  it("moves an item to the cart and removes it from the wishlist", () => {
    Wishlist.addItem(0);
    const { getByTestId, queryByTestId } = renderWishlist();

    fireEvent.click(getByTestId("move-to-cart-sauce-labs-bike-light"));

    expect(ShoppingCart.isItemInCart(0)).toBe(true);
    expect(Wishlist.isItemInWishlist(0)).toBe(false);
    expect(queryByTestId("wishlist-item")).toBeNull();
    expect(getByTestId("wishlist-empty")).toBeInTheDocument();
  });

  it("removes an item from the wishlist without adding it to the cart", () => {
    Wishlist.addItem(1);
    const { getByTestId, queryByTestId } = renderWishlist();

    fireEvent.click(
      getByTestId("remove-from-wishlist-sauce-labs-bolt-t-shirt"),
    );

    expect(Wishlist.isItemInWishlist(1)).toBe(false);
    expect(ShoppingCart.isItemInCart(1)).toBe(false);
    expect(queryByTestId("wishlist-item")).toBeNull();
  });
});
