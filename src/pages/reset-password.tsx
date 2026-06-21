import { FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { FiArrowRight, FiLock } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useResetPasswordMutation } from "../redux/api/userAPI";
import { authSuccess, userNotExist } from "../redux/reducer/userReducer";
import { MessageResponse } from "../types/api-types";
import { decodeUserFromToken } from "../utils/auth";

const getErrorMessage = (error: unknown) => {
  const apiError = error as FetchBaseQueryError;
  const data = apiError.data as MessageResponse | undefined;

  return data?.message || "Something went wrong";
};

const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const params = useParams();
  const [password, setPassword] = useState("");
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const token = searchParams.get("token") || params.token || "";

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!token) {
      toast.error("Reset token is missing");
      return;
    }

    try {
      const res = await resetPassword({ token, password }).unwrap();
      const user = decodeUserFromToken(res.token);

      if (!user) {
        dispatch(userNotExist());
        toast.error("Invalid login token");
        return;
      }

      dispatch(authSuccess({ user, token: res.token }));
      toast.success(res.message);
      void navigate("/");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <main className="login reset-password-page">
      <section className="auth-panel reset-panel">
        <img src="/shoppulse_logo.png" alt="ShopPulse" className="auth-logo" />
        <h2>Create a New Password</h2>
        <p>Enter a new password for your ShopPulse account.</p>

        <form onSubmit={submitHandler}>
          <label>
            <span>New password</span>
            <div>
              <FiLock />
              <input
                required
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </label>

          <button className="auth-submit" type="submit" disabled={isLoading}>
            <span>Reset Password</span>
            <FiArrowRight />
          </button>
        </form>

        <Link className="auth-switch" to="/login">
          Back to login
        </Link>
      </section>
    </main>
  );
};

export default ResetPassword;
