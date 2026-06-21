import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import CartItemCard from "../components/cart-item";
import {
  addToCart,
  calculatePrice,
  discountApplied,
  removeCartItem,
  saveCoupon,
} from "../redux/reducer/cartReducer";
import { RootState, server } from "../redux/store";
import { CartItem } from "../types/types";

const Cart = () => {
  const { cartItems, subtotal, tax, total, shippingCharges, discount, coupon } =
    useSelector((state: RootState) => state.cartReducer);
  const dispatch = useDispatch();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [modalCouponCode, setModalCouponCode] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isApplying, setIsApplying] = useState<boolean>(false);

  const incrementHandler = (cartItem: CartItem) => {
    if (cartItem.quantity >= cartItem.stock) return;

    dispatch(addToCart({ ...cartItem, quantity: cartItem.quantity + 1 }));
  };
  const decrementHandler = (cartItem: CartItem) => {
    if (cartItem.quantity <= 1) return;

    dispatch(addToCart({ ...cartItem, quantity: cartItem.quantity - 1 }));
  };
  const removeHandler = (productId: string) => {
    dispatch(removeCartItem(productId));
  };

  useEffect(() => {
    dispatch(calculatePrice());
  }, [cartItems]);

  const openModalHandler = () => {
    setErrorMsg("");
    setModalCouponCode("");
    dialogRef.current?.showModal();
  };

  const closeModalHandler = () => {
    dialogRef.current?.close();
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalCouponCode.trim()) return;

    setIsApplying(true);
    setErrorMsg("");

    try {
      const { data } = await axios.get(
        `${server}/api/v1/payment/discount?coupon=${modalCouponCode.trim()}`
      );
      dispatch(discountApplied(data.discount));
      dispatch(saveCoupon(modalCouponCode.trim()));
      dispatch(calculatePrice());
      dialogRef.current?.close();
    } catch {
      setErrorMsg("Wrong coupon code");
    } finally {
      setIsApplying(false);
    }
  };

  const removeCouponHandler = () => {
    dispatch(discountApplied(0));
    dispatch(saveCoupon(""));
    dispatch(calculatePrice());
  };

  return (
    <div className="cart">
      <main>
        {cartItems.length > 0 ? (
          cartItems.map((i, idx) => (
            <CartItemCard
              incrementHandler={incrementHandler}
              decrementHandler={decrementHandler}
              removeHandler={removeHandler}
              key={idx}
              cartItem={i}
            />
          ))
        ) : (
          <h1>No Items Added</h1>
        )}
      </main>
      <aside>
        <p>Subtotal: ₹{subtotal}</p>
        <p>Shipping Charges: ₹{shippingCharges}</p>
        <p>Tax: ₹{tax}</p>
        <p>
          Discount: <em className="red"> - ₹{discount}</em>
        </p>
        <p>
          <b>Total: ₹{total}</b>
        </p>

        {discount > 0 && coupon ? (
          <div className="coupon-saved-card">
            <span className="saved-amount">You have saved ₹{discount}!</span>
            <span className="coupon-code-applied">
              Applied Code: <code>{coupon}</code>
            </span>
            <button className="remove-coupon-btn" onClick={removeCouponHandler}>
              Remove Coupon
            </button>
          </div>
        ) : (
          <button className="apply-coupon-btn" onClick={openModalHandler}>
            Apply Coupon
          </button>
        )}

        {cartItems.length > 0 && <Link to="/shipping">Checkout</Link>}
      </aside>

      <dialog ref={dialogRef} className="coupon-modal">
        <button
          type="button"
          className="coupon-modal__close"
          onClick={closeModalHandler}
          aria-label="Close coupon dialog"
        >
          X
        </button>
        <h2>Apply Coupon Code</h2>
        <p className="coupon-modal__hint">
          Enter a valid coupon code to unlock your discount. The offer will be
          applied instantly to your order total.
        </p>
        <form onSubmit={handleApplyCoupon} className="coupon-modal__form">
          <input
            type="text"
            placeholder="Enter Coupon Code"
            value={modalCouponCode}
            onChange={(e) => setModalCouponCode(e.target.value)}
            required
            disabled={isApplying}
          />
          {errorMsg && <div className="coupon-modal__error">{errorMsg}</div>}
          <button type="submit" disabled={isApplying}>
            {isApplying ? "Applying..." : "Apply"}
          </button>
        </form>
      </dialog>
    </div>
  );
};

export default Cart;
