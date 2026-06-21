import { FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiUser, FiCalendar, FiArrowRight } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  useForgotPasswordMutation,
  useLoginMutation,
  useSignupMutation,
} from "../redux/api/userAPI";
import { authSuccess, userNotExist } from "../redux/reducer/userReducer";
import { MessageResponse } from "../types/api-types";
import { decodeUserFromToken } from "../utils/auth";

type AuthMode = "login" | "signup" | "forgot";

const getErrorMessage = (error: unknown) => {
  const apiError = error as FetchBaseQueryError;
  const data = apiError.data as MessageResponse | undefined;

  return data?.message || "Something went wrong";
};

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [dob, setDob] = useState("");

  const [login, { isLoading: isLoggingIn }] = useLoginMutation();
  const [signup, { isLoading: isSigningUp }] = useSignupMutation();
  const [forgotPassword, { isLoading: isSendingReset }] =
    useForgotPasswordMutation();

  const loading = isLoggingIn || isSigningUp || isSendingReset;

  const completeAuth = (token: string, message: string) => {
    const user = decodeUserFromToken(token);

    if (!user) {
      dispatch(userNotExist());
      toast.error("Invalid login token");
      return;
    }

    dispatch(authSuccess({ user, token }));
    toast.success(message);
    void navigate("/");
  };

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      if (mode === "forgot") {
        const res = await forgotPassword({ email }).unwrap();
        toast.success(res.message);
        setMode("login");
        return;
      }

      if (mode === "signup") {
        if (!gender) {
          toast.error("Please select gender");
          return;
        }

        const res = await signup({
          name,
          email,
          password,
          gender,
          dob,
        }).unwrap();

        completeAuth(res.token, res.message);
        return;
      }

      const res = await login({ email, password }).unwrap();
      completeAuth(res.token, res.message);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const title =
    mode === "signup"
      ? "Create Your ShopPulse Account"
      : mode === "forgot"
      ? "Reset Your Password"
      : "Login to ShopPulse";

  return (
    <main className="login">
      <section className="auth-shell">
        <aside className="auth-visual">
          <img src="/login_page_img.jpeg" alt="ShopPulse shopping" />
        </aside>

        <section className="auth-panel">
          <h2>{title}</h2>

          {mode !== "forgot" && (
            <div className="auth-tabs">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => setMode("login")}
              >
                Login
              </button>
              <button
                type="button"
                className={mode === "signup" ? "active" : ""}
                onClick={() => setMode("signup")}
              >
                Signup
              </button>
            </div>
          )}

          <form onSubmit={submitHandler}>
            {mode === "signup" && (
              <label>
                <span>Name</span>
                <div>
                  <FiUser />
                  <input
                    required
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </label>
            )}

            <label>
              <span>Email</span>
              <div>
                <FiMail />
                <input
                  required
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </label>

            {mode !== "forgot" && (
              <label>
                <span>Password</span>
                <div>
                  <FiLock />
                  <input
                    required
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </label>
            )}

            {mode === "signup" && (
              <div className="auth-grid">
                <label>
                  <span>Gender</span>
                  <select
                    required
                    value={gender}
                    onChange={(e) =>
                      setGender(e.target.value as "male" | "female")
                    }
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </label>
                <label>
                  <span>Date of birth</span>
                  <div>
                    <FiCalendar />
                    <input
                      required
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                    />
                  </div>
                </label>
              </div>
            )}

            {mode === "login" && (
              <button
                className="auth-link"
                type="button"
                onClick={() => setMode("forgot")}
              >
                Forgot password?
              </button>
            )}

            <button className="auth-submit" type="submit" disabled={loading}>
              <span>
                {mode === "signup"
                  ? "Create Account"
                  : mode === "forgot"
                  ? "Send Reset Link"
                  : "Login"}
              </span>
              <FiArrowRight />
            </button>
          </form>

          {mode === "forgot" && (
            <button
              className="auth-switch"
              type="button"
              onClick={() => setMode("login")}
            >
              Back to login
            </button>
          )}
        </section>
      </section>
    </main>
  );
};

export default Login;
