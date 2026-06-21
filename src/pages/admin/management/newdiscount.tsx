import { FormEvent, useState } from "react";
import { FaChevronLeft } from "react-icons/fa6";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import { useCreateCouponMutation } from "../../../redux/api/discountAPI";
import { RootState } from "../../../redux/store";
import { numberInputValue, parseNumberInput, responseToast } from "../../../utils/features";

const NewDiscount = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const navigate = useNavigate();

  const [createCoupon, { isLoading }] = useCreateCouponMutation();

  const [code, setCode] = useState("");
  const [amount, setAmount] = useState(0);

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = await createCoupon({
      adminId: user?._id!,
      code,
      amount,
    });

    responseToast(res, navigate, "/admin/discount");
  };

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="admin-form-page">
        <div className="admin-form-page__header">
          <div>
            <h1>
              <Link to="/admin/discount" className="back-arrow-link" aria-label="Go back">
                <FaChevronLeft />
              </Link>
              New Discount
            </h1>
            <p>Create a new coupon code for customers</p>
          </div>
        </div>

        <article className="admin-form-card">
          <form onSubmit={submitHandler}>
            <h2>Coupon Details</h2>

            <div className="form-group">
              <label htmlFor="new-coupon-code">Coupon Code</label>
              <input
                id="new-coupon-code"
                required
                type="text"
                placeholder="e.g. SAVE20"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="new-coupon-amount">Discount Amount (₹)</label>
              <input
                id="new-coupon-amount"
                required
                type="number"
                min={0}
                placeholder="Enter discount amount"
                value={numberInputValue(amount)}
                onChange={(e) => setAmount(parseNumberInput(e.target.value))}
              />
            </div>

            <button className="submit-btn" disabled={isLoading} type="submit">
              {isLoading ? "Creating..." : "Create Discount"}
            </button>
          </form>
        </article>
      </main>
    </div>
  );
};

export default NewDiscount;
