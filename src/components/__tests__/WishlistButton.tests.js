import React from "react";
import { render, fireEvent, act } from "@testing-library/react";
import WishlistButton from "../WishlistButton";
import { Wishlist } from "../../utils/wishlist";

let props;

describe("WishlistButton", () => {
  beforeEach(() => {
    window.localStorage.clear();
    props = { history: { push: jest.fn() } };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders without a badge when the wishlist is empty", () => {
    const { queryByTestId, getByTestId } = render(
      <WishlistButton.WrappedComponent {...props} />,
    );
    expect(queryByTestId("wishlist-badge")).toBeNull();
    expect(getByTestId("wishlist-link")).toHaveAttribute(
      "aria-label",
      "Wishlist, empty",
    );
  });

  it("shows the number of saved items in the badge", () => {
    Wishlist.addItem(1);
    Wishlist.addItem(2);
    const { getByTestId } = render(
      <WishlistButton.WrappedComponent {...props} />,
    );
    expect(getByTestId("wishlist-badge")).toHaveTextContent("2");
    expect(getByTestId("wishlist-link")).toHaveAttribute(
      "aria-label",
      "Wishlist, 2 items",
    );
  });

  it("updates the badge when the wishlist changes", () => {
    const { queryByTestId, getByTestId } = render(
      <WishlistButton.WrappedComponent {...props} />,
    );
    expect(queryByTestId("wishlist-badge")).toBeNull();

    act(() => {
      Wishlist.addItem(4);
    });
    expect(getByTestId("wishlist-badge")).toHaveTextContent("1");

    act(() => {
      Wishlist.removeItem(4);
    });
    expect(queryByTestId("wishlist-badge")).toBeNull();
  });

  it("navigates to the wishlist page when clicked", () => {
    const { getByTestId } = render(
      <WishlistButton.WrappedComponent {...props} />,
    );
    fireEvent.click(getByTestId("wishlist-link"));
    expect(props.history.push).toHaveBeenCalledWith("/wishlist.html");
  });
});
