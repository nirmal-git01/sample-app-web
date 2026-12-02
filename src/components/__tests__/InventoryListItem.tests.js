import React from "react";
import { render, fireEvent } from "@testing-library/react";
import InventoryListItem from "../InventoryListItem";
import * as Credentials from "../../utils/Credentials";
import { Wishlist } from "../../utils/wishlist";

let props;

describe("InventoryListItem", () => {
  beforeEach(() => {
    props = {
      desc: "Swag Item description",
      history: { push: jest.fn() },
      id: 1,
      image_url: "image.png",
      name: "Swag Item name",
      price: 9.99,
      isTextAlignRight: false,
      missAlignButton: false,
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should render with default props", () => {
    const { asFragment } = render(
      <InventoryListItem.WrappedComponent {...props} />,
    );
    expect(asFragment()).toMatchSnapshot();
  });

  it("should render with text aligned right", () => {
    const { asFragment } = render(
      <InventoryListItem.WrappedComponent {...props} isTextAlignRight />,
    );
    expect(asFragment()).toMatchSnapshot();
  });

  it("should be able to open the details page when the swag image is clicked", () => {
    const { getByTestId } = render(
      <InventoryListItem.WrappedComponent {...props} />,
    );
    fireEvent.click(getByTestId(`item-${props.id}-img-link`));
    expect(props.history.push).toHaveBeenCalledWith(
      `/inventory-item.html?id=${props.id}`,
    );
  });

  it("should be able to open the details page when the swag item title is clicked", () => {
    const { getByTestId } = render(
      <InventoryListItem.WrappedComponent {...props} />,
    );
    fireEvent.click(getByTestId(`item-${props.id}-title-link`));
    expect(props.history.push).toHaveBeenCalledWith(
      `/inventory-item.html?id=${props.id}`,
    );
  });

  it("should toggle the wishlist heart on and off", () => {
    window.localStorage.clear();
    const { getByTestId } = render(
      <InventoryListItem.WrappedComponent {...props} />,
    );
    const heart = getByTestId("wishlist-toggle-swag-item-name");
    expect(heart).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(heart);
    expect(Wishlist.isItemInWishlist(props.id)).toBe(true);
    expect(heart).toHaveAttribute("aria-pressed", "true");
    expect(heart).toHaveAttribute(
      "aria-label",
      "Remove Swag Item name from wishlist",
    );

    fireEvent.click(heart);
    expect(Wishlist.isItemInWishlist(props.id)).toBe(false);
    expect(heart).toHaveAttribute("aria-pressed", "false");
  });

  it("should show the heart as active when the item is already in the wishlist", () => {
    window.localStorage.clear();
    Wishlist.addItem(props.id);
    const { getByTestId } = render(
      <InventoryListItem.WrappedComponent {...props} />,
    );
    expect(getByTestId("wishlist-toggle-swag-item-name")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("should be able to open the details page for a problem user when the swag item title is clicked", () => {
    const isProblemUserSpy = jest.spyOn(Credentials, "isProblemUser");
    isProblemUserSpy.mockReturnValue(true);
    const { getByTestId } = render(
      <InventoryListItem.WrappedComponent {...props} />,
    );
    fireEvent.click(getByTestId(`item-${props.id}-title-link`));
    expect(props.history.push).toHaveBeenCalledWith(
      `/inventory-item.html?id=${props.id + 1}`,
    );
    isProblemUserSpy.mockClear();
  });
});
