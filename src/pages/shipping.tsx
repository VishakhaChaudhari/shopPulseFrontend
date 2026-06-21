import axios from "axios";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiArrowRight,
  FiHash,
  FiHome,
  FiMapPin,
  FiNavigation,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { saveShippingInfo } from "../redux/reducer/cartReducer";
import { RootState, server } from "../redux/store";
import { getAuthHeader } from "../utils/auth";

const Shipping = () => {
  const { cartItems, coupon } = useSelector(
    (state: RootState) => state.cartReducer
  );
  const { user } = useSelector((state: RootState) => state.userReducer);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [shippingInfo, setShippingInfo] = useState({
    address: "",
    city: "",
    state: "",
    country: "",
    pinCode: "",
  });

  const changeHandler = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setShippingInfo((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    dispatch(saveShippingInfo(shippingInfo));

    try {
      const { data } = await axios.post(
        `${server}/api/v1/payment/create?id=${user?._id}`,
        {
          items: cartItems,
          shippingInfo,
          coupon,
        },
        {
          headers: {
            Authorization: getAuthHeader(),
            "Content-Type": "application/json",
          },
        }
      );

      navigate("/pay", {
        state: data.clientSecret,
      });
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    }
  };

  useEffect(() => {
    if (cartItems.length <= 0) {
      void navigate("/cart");
    }
  }, [cartItems, navigate]);

  return (
    <main className="login shipping">
      <div className="shipping-wrap">
        <section className="auth-shell shipping-shell">
        <section className="auth-panel">
          <h2>Shipping Address</h2>

          <form onSubmit={submitHandler}>
            <label>
              <span>Address</span>
              <div>
                <FiMapPin />
                <input
                  required
                  type="text"
                  placeholder="Enter your address"
                  name="address"
                  value={shippingInfo.address}
                  onChange={changeHandler}
                />
              </div>
            </label>

            <label>
              <span>City</span>
              <div>
                <FiHome />
                <input
                  required
                  type="text"
                  placeholder="Enter your city"
                  name="city"
                  value={shippingInfo.city}
                  onChange={changeHandler}
                />
              </div>
            </label>

            <label>
              <span>State</span>
              <div>
                <FiNavigation />
                <input
                  required
                  type="text"
                  placeholder="Enter your state"
                  name="state"
                  value={shippingInfo.state}
                  onChange={changeHandler}
                />
              </div>
            </label>

            <label>
              <span>Country</span>
              <select
                name="country"
                required
                value={shippingInfo.country}
                onChange={changeHandler}
                className={shippingInfo.country ? "" : "select-placeholder"}
              >
                <option value="">Choose country</option>
                <option value="india">India</option>
              </select>
            </label>

            <label>
              <span>Pin Code</span>
              <div>
                <FiHash />
                <input
                  required
                  type="number"
                  placeholder="Enter pin code"
                  name="pinCode"
                  value={shippingInfo.pinCode}
                  onChange={changeHandler}
                />
              </div>
            </label>

            <button className="auth-submit" type="submit">
              <span>Pay Now</span>
              <FiArrowRight />
            </button>
          </form>
        </section>
      </section>
      </div>
    </main>
  );
};

export default Shipping;
