import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaChevronLeft, FaTrash } from "react-icons/fa6";
import { useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import { Skeleton } from "../../../components/loader";
import {
  useCouponDetailsQuery,
  useDeleteCouponMutation,
  useUpdateCouponMutation,
} from "../../../redux/api/discountAPI";
import { RootState } from "../../../redux/store";
import { CustomError } from "../../../types/api-types";
import { numberInputValue, parseNumberInput, responseToast } from "../../../utils/features";

const DiscountManagement = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { id } = useParams();
  const navigate = useNavigate();

  const { isLoading, data, isError, error } = useCouponDetailsQuery(
    { adminId: user?._id!, couponId: id! },
    { skip: !user?._id || !id }
  );

  const [updateCoupon, { isLoading: isUpdating }] = useUpdateCouponMutation();
  const [deleteCoupon, { isLoading: isDeleting }] = useDeleteCouponMutation();

  const [code, setCode] = useState("");
  const [amount, setAmount] = useState(0);

  if (isError) {
    const err = error as CustomError;
    toast.error(err.data?.message || "Failed to load discount");
  }

  useEffect(() => {
    if (data) {
      setCode(data.coupon.code);
      setAmount(data.coupon.amount);
    }
  }, [data]);

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = await updateCoupon({
      adminId: user?._id!,
      couponId: id!,
      code,
      amount,
    });

    responseToast(res, navigate, "/admin/discount");
  };

  const deleteHandler = async () => {
    const res = await deleteCoupon({
      adminId: user?._id!,
      couponId: id!,
    });

    responseToast(res, navigate, "/admin/discount");
  };

  const isBusy = isUpdating || isDeleting;

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="admin-form-page">
        {isLoading ? (
          <Skeleton length={20} />
        ) : (
          <>
            <div className="admin-form-page__header">
              <div>
                <h1>
                  <Link to="/admin/discount" className="back-arrow-link" aria-label="Go back">
                    <FaChevronLeft />
                  </Link>
                  Manage Discount
                </h1>
                <p>Update coupon code and discount amount</p>
              </div>
              <div className="admin-form-page__actions">
                <button
                  type="button"
                  className="admin-form-page__delete-btn"
                  onClick={deleteHandler}
                  disabled={isBusy}
                >
                  <FaTrash />
                  Delete
                </button>
              </div>
            </div>

            <article className="admin-form-card">
              <form onSubmit={submitHandler}>
                <h2>Coupon Details</h2>

                <div className="form-group">
                  <label htmlFor="coupon-code">Coupon Code</label>
                  <input
                    id="coupon-code"
                    required
                    type="text"
                    placeholder="e.g. SAVE20"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="coupon-amount">Discount Amount (₹)</label>
                  <input
                    id="coupon-amount"
                    required
                    type="number"
                    min={0}
                    placeholder="Enter discount amount"
                    value={numberInputValue(amount)}
                    onChange={(e) => setAmount(parseNumberInput(e.target.value))}
                  />
                </div>

                <button
                  className="submit-btn"
                  disabled={isBusy}
                  type="submit"
                >
                  {isUpdating ? "Updating..." : "Update Discount"}
                </button>
              </form>
            </article>
          </>
        )}
      </main>
    </div>
  );
};

export default DiscountManagement;
