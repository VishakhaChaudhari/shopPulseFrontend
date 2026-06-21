import { FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { CartItem } from "../types/types";
import { transformImage } from "../utils/features";

type CartItemProps = {
  cartItem: CartItem;
  incrementHandler: (cartItem: CartItem) => void;
  decrementHandler: (cartItem: CartItem) => void;
  removeHandler: (id: string) => void;
};

const CartItemComponent = ({
  cartItem,
  incrementHandler,
  decrementHandler,
  removeHandler,
}: CartItemProps) => {
  const { photo, productId, name, price, quantity } = cartItem;

  return (
    <div className="cart-item">
      <img src={transformImage(photo)} alt={name} />
      <article>
        <Link to={`/product/${productId}`}>{name}</Link>
        <span>₹{price}</span>
      </article>

      <div className="cart-item__qty">
        <button type="button" onClick={() => decrementHandler(cartItem)}>
          -
        </button>
        <p>{quantity}</p>
        <button type="button" onClick={() => incrementHandler(cartItem)}>
          +
        </button>
      </div>

      <button
        type="button"
        className="cart-item__remove"
        onClick={() => removeHandler(productId)}
      >
        <FaTrash />
      </button>
    </div>
  );
};

export default CartItemComponent;
