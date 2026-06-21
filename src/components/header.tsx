import { Link, useLocation } from "react-router-dom";
import {
  FaSearch,
  FaUser,
  FaSignOutAlt,
  FaShoppingCart,
} from "react-icons/fa";
import { useState } from "react";
import { User } from "../types/types";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { toggleSidebar, userNotExist } from "../redux/reducer/userReducer";
import { RootState } from "../redux/store";
import { HiMenuAlt4 } from "react-icons/hi";

interface PropsType {
  user: User | null;
}

const Header = ({ user }: PropsType) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cartReducer.cartItems);
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const logoutHandler = () => {
    dispatch(userNotExist());
    toast.success("Sign Out Successfully");
    setIsOpen(false);
  };

  const location = useLocation();
  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <nav className="header">
      <div className="header-brand">
        {isAdminPage && (
          <button
            className="header-sidebar-toggle"
            onClick={() => dispatch(toggleSidebar())}
            aria-label="Toggle admin menu"
          >
            <HiMenuAlt4 />
          </button>
        )}
        <Link className="header-logo" onClick={() => setIsOpen(false)} to={"/"}>
          <img src="/shoppulse_logo.png" alt="ShopPulse" />
        </Link>
      </div>

      <div className="header-links">
        <Link onClick={() => setIsOpen(false)} to={"/"}>
          HOME
        </Link>
        <Link
          className="header-icon-link"
          onClick={() => setIsOpen(false)}
          to={"/search"}
          aria-label="Search"
        >
          <FaSearch />
        </Link>

        <Link
          className="header-cart"
          onClick={() => setIsOpen(false)}
          to={"/cart"}
          aria-label={`Cart, ${cartCount} items`}
        >
          <FaShoppingCart />
          {cartCount > 0 && <span className="header-cart__count">{cartCount}</span>}
        </Link>

        {user?._id ? (
          <div className="header-user-menu">
            <button
              className="header-user-btn"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label="User menu"
              aria-expanded={isOpen}
            >
              <FaUser />
            </button>
            <dialog className="header-user-dialog" open={isOpen}>
              <div>
                {user.role === "admin" && (
                  <Link onClick={() => setIsOpen(false)} to="/admin/dashboard">
                    Admin
                  </Link>
                )}

                <Link onClick={() => setIsOpen(false)} to="/orders">
                  Orders
                </Link>
                <button type="button" onClick={logoutHandler}>
                  <FaSignOutAlt />
                </button>
              </div>
            </dialog>
          </div>
        ) : (
          <Link className="header-user-btn" to={"/login"} aria-label="Sign in">
            <FaUser />
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Header;
