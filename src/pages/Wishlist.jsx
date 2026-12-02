import React, { useEffect, useState } from "react";
import { withRouter } from "../utils/withRouter";
import { ROUTES } from "../utils/Constants";
import { ShoppingCart } from "../utils/shopping-cart";
import { Wishlist } from "../utils/wishlist";
import { InventoryData } from "../utils/InventoryData";
import getImage from "../utils/imageLoader";
import SwagLabsFooter from "../components/Footer";
import HeaderContainer from "../components/HeaderContainer";
import Button, { BUTTON_SIZES, BUTTON_TYPES } from "../components/Button";
import "./Wishlist.css";

const WishlistPage = ({ history }) => {
  const [savedIds, setSavedIds] = useState(() =>
    Wishlist.getWishlistContents(),
  );

  useEffect(
    () => Wishlist.subscribe(() => setSavedIds(Wishlist.getWishlistContents())),
    [],
  );

  const items = savedIds
    .map((id) => InventoryData.find((item) => item.id === id))
    .filter(Boolean);

  const moveToCart = (id) => {
    ShoppingCart.addItem(id);
    Wishlist.removeItem(id);
  };

  return (
    <div id="page_wrapper" className="page_wrapper">
      <div id="contents_wrapper">
        <HeaderContainer secondaryTitle="Your Wishlist" />
        <div
          id="wishlist_contents_container"
          className="wishlist_contents_container"
          data-test="wishlist-contents-container"
          role="main"
        >
          {items.length === 0 ? (
            <div className="wishlist_empty" data-test="wishlist-empty">
              <p>Your wishlist is empty.</p>
              <Button
                label="Continue Shopping"
                onClick={(evt) => {
                  evt.preventDefault();
                  history.push(ROUTES.INVENTORY);
                }}
                size={BUTTON_SIZES.MEDIUM}
                testId="wishlist-continue-shopping"
                type={BUTTON_TYPES.PRIMARY}
              />
            </div>
          ) : (
            <ul className="wishlist_list" data-test="wishlist-list">
              {items.map((item) => {
                const slug = item.name.replace(/\s+/g, "-").toLowerCase();
                return (
                  <li
                    key={item.id}
                    className="wishlist_item"
                    data-test="wishlist-item"
                  >
                    <img
                      className="wishlist_item_img"
                      alt={item.name}
                      src={getImage(item.image_url)}
                    />
                    <div className="wishlist_item_info">
                      <div
                        className="wishlist_item_name"
                        data-test="wishlist-item-name"
                      >
                        {item.name}
                      </div>
                      <div
                        className="wishlist_item_desc"
                        data-test="wishlist-item-desc"
                      >
                        {item.desc}
                      </div>
                      <div
                        className="wishlist_item_price"
                        data-test="wishlist-item-price"
                      >
                        ${item.price}
                      </div>
                      <div className="wishlist_item_actions">
                        <Button
                          label="Move to Cart"
                          onClick={() => moveToCart(item.id)}
                          size={BUTTON_SIZES.SMALL}
                          testId={`move-to-cart-${slug}`}
                          type={BUTTON_TYPES.PRIMARY}
                        />
                        <Button
                          label="Remove"
                          onClick={() => Wishlist.removeItem(item.id)}
                          size={BUTTON_SIZES.SMALL}
                          testId={`remove-from-wishlist-${slug}`}
                          type={BUTTON_TYPES.SECONDARY}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      <SwagLabsFooter />
    </div>
  );
};

export default withRouter(WishlistPage);
