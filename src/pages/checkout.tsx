import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiArrowRight } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useNewOrderMutation } from "../redux/api/orderAPI";
import { resetCart } from "../redux/reducer/cartReducer";
import { RootState } from "../redux/store";
import { NewOrderRequest } from "../types/api-types";
import { responseToast } from "../utils/features";

const stripeKey = import.meta.env.VITE_STRIPE_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : Promise.resolve(null);

const stripeAppearance = {
  theme: "stripe" as const,
  variables: {
    colorPrimary: "#f4752c",
    colorBackground: "#ffffff",
    colorText: "#111827",
    colorDanger: "#d94832",
    fontFamily: '"Segoe UI", "Trebuchet MS", Verdana, sans-serif',
    borderRadius: "6px",
  },
  rules: {
    ".Label": {
      fontWeight: "600",
    },
  },
};

const CheckOutForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state: RootState) => state.userReducer);

  const {
    shippingInfo,
    cartItems,
    subtotal,
    tax,
    discount,
    shippingCharges,
    total,
  } = useSelector((state: RootState) => state.cartReducer);

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isPaymentReady, setIsPaymentReady] = useState<boolean>(false);
  const [paymentLoadError, setPaymentLoadError] = useState<string>("");

  const [newOrder] = useNewOrderMutation();

  useEffect(() => {
    if (isPaymentReady || paymentLoadError) return;

    const timeoutId = window.setTimeout(() => {
      setPaymentLoadError(
        "Payment form is taking too long to load. Please refresh and try again."
      );
    }, 15000);

    return () => window.clearTimeout(timeoutId);
  }, [isPaymentReady, paymentLoadError]);

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return toast.error("Payment form is still loading");
    }

    setIsProcessing(true);

    try {
      const submitResult = await elements.submit();

      if (submitResult.error) {
        return toast.error(
          submitResult.error.message || "Please check your payment details"
        );
      }

      const orderData: NewOrderRequest = {
        shippingInfo,
        orderItems: cartItems,
        subtotal,
        tax,
        discount,
        shippingCharges,
        total,
        user: user?._id!,
      };

      const { paymentIntent, error } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: window.location.origin },
        redirect: "if_required",
      });

      if (error) {
        return toast.error(error.message || "Something Went Wrong");
      }

      if (!paymentIntent) {
        return toast.error("Payment could not be confirmed");
      }

      if (paymentIntent.status === "succeeded") {
        const res = await newOrder(orderData);
        dispatch(resetCart());
        responseToast(res, navigate, "/orders");
        return;
      }

      toast.error(`Payment status: ${paymentIntent.status}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Payment failed to complete"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const buttonLabel = paymentLoadError
    ? "Payment unavailable"
    : isProcessing
    ? "Processing..."
    : isPaymentReady
    ? "Pay Now"
    : "Loading payment...";

  return (
    <main className="login checkout">
      <div className="checkout-wrap">
        <section className="auth-shell checkout-shell">
          <section className="auth-panel">
            <h2>Complete Payment</h2>

            <p className="checkout-summary">
              Order total: <strong>₹{total}</strong>
            </p>

            <form onSubmit={submitHandler}>
              <div className="checkout-payment">
                <PaymentElement
                  onReady={() => {
                    setPaymentLoadError("");
                    setIsPaymentReady(true);
                  }}
                  onLoadError={(event) => {
                    const message =
                      event.error.message ||
                      "Payment form failed to load. Please check payment settings.";

                    setIsPaymentReady(false);
                    setPaymentLoadError(message);
                    toast.error(message);
                  }}
                />
              </div>
              {paymentLoadError && (
                <p className="checkout-error">{paymentLoadError}</p>
              )}

              <button
                className="auth-submit"
                type="submit"
                disabled={isProcessing || !isPaymentReady || !!paymentLoadError}
              >
                <span>{buttonLabel}</span>
                <FiArrowRight />
              </button>
            </form>
          </section>
        </section>
      </div>
    </main>
  );
};

const Checkout = () => {
  const location = useLocation();

  const clientSecret: string | undefined = location.state;

  if (!clientSecret) return <Navigate to={"/shipping"} />;

  if (!stripeKey) {
    toast.error("Stripe publishable key is missing");
    return <Navigate to={"/shipping"} />;
  }

  return (
    <Elements
      options={{
        clientSecret,
        appearance: stripeAppearance,
      }}
      stripe={stripePromise}
    >
      <CheckOutForm />
    </Elements>
  );
};

export default Checkout;
