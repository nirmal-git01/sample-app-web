import React, { useEffect, useState } from "react";
import { withRouter } from "../utils/withRouter";
import PropTypes from "prop-types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { Wishlist } from "../utils/wishlist";
import { ROUTES } from "../utils/Constants";
import "./WishlistButton.css";

const WishlistButton = ({ history }) => {
  const [count, setCount] = useState(Wishlist.getWishlistContents().length);

  useEffect(
    () =>
      Wishlist.subscribe(() => setCount(Wishlist.getWishlistContents().length)),
    [],
  );

  const hasItems = count > 0;
  const iconClass = `wishlist_icon${hasItems ? " wishlist_icon_active" : ""}`;

  return (
    <button
      type="button"
      className="wishlist_link"
      onClick={() => history.push(ROUTES.WISHLIST)}
      data-test="wishlist-link"
      aria-label={hasItems ? `Wishlist, ${count} items` : "Wishlist, empty"}
    >
      <FontAwesomeIcon icon={faHeart} className={iconClass} />
      {hasItems && (
        <span className="wishlist_badge" data-test="wishlist-badge">
          {count}
        </span>
      )}
    </button>
  );
};

WishlistButton.propTypes = {
  /**
   * The history
   */
  history: PropTypes.shape({
    push: PropTypes.func.isRequired,
  }).isRequired,
};

export default withRouter(WishlistButton);
