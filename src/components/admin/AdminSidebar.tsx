import { useEffect, useState } from "react";
import { AiFillFileText } from "react-icons/ai";
import { IoIosPeople } from "react-icons/io";
import {
  RiCoupon3Fill,
  RiDashboardFill,
  RiShoppingBag3Fill,
} from "react-icons/ri";
import { Link, useLocation } from "react-router-dom";
import { IconType } from "react-icons";
import { MdDiscount } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { setSidebarOpen } from "../../redux/reducer/userReducer";

const MOBILE_BREAKPOINT = 1100;

const NAV_ITEMS = [
  { url: "/admin/dashboard", text: "Dashboard", Icon: RiDashboardFill },
  { url: "/admin/product", text: "Product", Icon: RiShoppingBag3Fill },
  { url: "/admin/customer", text: "Customer", Icon: IoIosPeople },
  { url: "/admin/transaction", text: "Transaction", Icon: AiFillFileText },
  { url: "/admin/discount", text: "Discount", Icon: MdDiscount },
  { url: "/admin/coupon", text: "Coupon", Icon: RiCoupon3Fill },
] as const;

const AdminSidebar = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const isSidebarOpen = useSelector(
    (state: RootState) => state.userReducer.isSidebarOpen
  );
  const [phoneActive, setPhoneActive] = useState<boolean>(
    window.innerWidth < MOBILE_BREAKPOINT
  );

  const closeSidebar = () => dispatch(setSidebarOpen(false));

  useEffect(() => {
    const resizeHandler = () => {
      const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
      setPhoneActive(isMobile);
      if (!isMobile) dispatch(setSidebarOpen(false));
    };

    window.addEventListener("resize", resizeHandler);
    return () => window.removeEventListener("resize", resizeHandler);
  }, [dispatch]);

  useEffect(() => {
    closeSidebar();
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow =
      phoneActive && isSidebarOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [phoneActive, isSidebarOpen]);

  return (
    <>
      {phoneActive && isSidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="Close admin menu"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`admin-sidebar${phoneActive ? " admin-sidebar--mobile" : ""}${
          isSidebarOpen ? " admin-sidebar--open" : ""
        }`}
      >
        <nav>
          <ul>
            {NAV_ITEMS.map(({ url, text, Icon }) => (
              <NavItem
                key={url}
                url={url}
                text={text}
                Icon={Icon}
                isActive={location.pathname.includes(url)}
                onNavigate={closeSidebar}
              />
            ))}
          </ul>
        </nav>

        {phoneActive && (
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={closeSidebar}
          >
            Close
          </button>
        )}
      </aside>
    </>
  );
};

interface NavItemProps {
  url: string;
  text: string;
  Icon: IconType;
  isActive: boolean;
  onNavigate: () => void;
}

const NavItem = ({
  url,
  text,
  Icon,
  isActive,
  onNavigate,
}: NavItemProps) => (
  <li className={isActive ? "active" : undefined}>
    <Link to={url} onClick={onNavigate}>
      <Icon />
      {text}
    </Link>
  </li>
);

export default AdminSidebar;
