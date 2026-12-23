import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { FaRegHeart } from "react-icons/fa";
import { FaArrowRight, FaHeadset } from "react-icons/fa6";
import { TbTruckDelivery } from "react-icons/tb";
import { LuShieldCheck } from "react-icons/lu";
import { Skeleton } from "../components/loader";
import RatingsComponent from "../components/ratings";
import {
  useCategoriesQuery,
  useLatestProductsQuery,
  useNewArrivalsProductsQuery,
  useTrendingProductsQuery,
} from "../redux/api/productAPI";
import { Product } from "../types/types";
import { transformImage } from "../utils/features";

const bannerImages = [
  { src: "/clothes_bannerr.jpeg", link: "/search?category=clothes" },
  { src: "/medicine_banner.png", link: "/search?category=medicines" },
  { src: "/mobile_banner.png", link: "/search?category=mobiles" },
];

const services = [
  {
    icon: <TbTruckDelivery />,
    title: "Free Delivery",
    description:
      "Enjoy complimentary standard shipping across India on all orders exceeding ₹200. Tracking included. Faster express options available.",
  },
  {
    icon: <LuShieldCheck />,
    title: "Secure Payment",
    description:
      "Shop with confidence. All transactions are 100% encrypted and secured by industry-leading gateways. We never store credit card details.",
  },
  {
    icon: <FaHeadset />,
    title: "24/7 Support",
    description:
      "Our friendly and expert support team is available via live chat, email, and toll-free phone around the clock, 365 days a year, for immediate assistance.",
  },
];

type ProductSectionProps = {
  title: string;
  products?: Product[];
  isLoading: boolean;
};

const ProductSection = ({ title, products, isLoading }: ProductSectionProps) => (
  <section className="weekly-products">
    <div className="section-heading">
      <h2>{title}</h2>
      <Link to="/search" className="view-all-arrow-btn" aria-label="View all">
        <FaArrowRight />
      </Link>
    </div>

    <div className="weekly-products__grid">
      {isLoading ? (
        Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="weekly-product-card weekly-product-card--skeleton">
            <Skeleton width="100%" length={1} height="14rem" />
            <Skeleton width="40%" length={1} height="0.75rem" />
            <Skeleton width="80%" length={1} height="1.1rem" />
            <Skeleton width="30%" length={1} height="1rem" />
          </div>
        ))
      ) : (
        products?.map((product) => (
          <article className="weekly-product-card" key={product._id}>
            <button type="button" className="wishlist" aria-label="Save product">
              <FaRegHeart />
            </button>

            <Link to={`/product/${product._id}`} className="weekly-product-card__link">
              <div className="weekly-product-card__image">
                <img
                  src={transformImage(product.photos?.[0]?.url, 500)}
                  alt={product.name}
                />
              </div>

              <div className="weekly-product-card__info">
                <span className="weekly-product-card__category">
                  {product.category}
                </span>
                <h3 className="weekly-product-card__title">{product.name}</h3>
                <p className="weekly-product-card__price">₹{product.price}</p>
                <div className="weekly-product-card__rating">
                  <RatingsComponent value={product.ratings} />
                  <small>({product.numOfReviews})</small>
                </div>
              </div>
            </Link>
          </article>
        ))
      )}
    </div>
  </section>
);

const Home = () => {
  const { isError } = useLatestProductsQuery("");
  const { data: trendingData, isLoading: trendingLoading } =
    useTrendingProductsQuery("");
  const { data: newArrivalsData, isLoading: newArrivalsLoading } =
    useNewArrivalsProductsQuery("");
  const { data: categoriesData, isLoading: categoriesLoading } = useCategoriesQuery("");

  const categoriesRef = useRef<HTMLDivElement>(null);

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const scrollCategoriesRight = () => {
    if (categoriesRef.current) {
      categoriesRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  if (isError) toast.error("Cannot Fetch the Products");

  return (
    <main className="home">
      {/* Banner Slider Section */}
      <section className="banner-slider">
        <div className="banner-slider__container">
          <div
            className="banner-slider__track"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {bannerImages.map((slide, index) => (
              <Link to={slide.link} className="banner-slider__slide" key={index}>
                <img src={slide.src} alt={`Banner ${index + 1}`} />
              </Link>
            ))}
          </div>
        </div>
        <div className="banner-slider__dots">
          {bannerImages.map((_, index) => (
            <button
              key={index}
              className={`banner-slider__dot ${index === currentSlide ? "active" : ""}`}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Explore Popular Categories Section */}
      <section className="explore-categories">
        <div className="section-heading">
          <h2>Explore Popular Categories</h2>
          <Link to="/search" className="view-all-arrow-btn" aria-label="View all">
            <FaArrowRight />
          </Link>
        </div>

        <div className="explore-categories__wrapper">
          <div className="explore-categories__list" ref={categoriesRef}>
            {categoriesLoading ? (
              Array.from({ length: 7 }).map((_, i) => (
                <div className="category-card-skeleton" key={i}>
                  <Skeleton width="6rem" height="6rem" length={1} />
                  <Skeleton width="4.5rem" length={1} height="1rem" />
                </div>
              ))
            ) : (
              categoriesData?.categories.map((cat) => (
                <Link
                  to={`/search?category=${encodeURIComponent(cat.name.toLowerCase())}`}
                  className="category-card"
                  key={cat._id}
                >
                  <div className="category-card__circle">
                    <img src={cat.img} alt={cat.name} />
                  </div>
                  <span className="category-card__name">{cat.name}</span>
                </Link>
              ))
            )}
          </div>
          <button
            className="explore-categories__scroll-btn"
            onClick={scrollCategoriesRight}
            aria-label="Scroll right"
          >
            <FaArrowRight />
          </button>
        </div>
      </section>

      <ProductSection
        title="Trending Products"
        products={trendingData?.products}
        isLoading={trendingLoading}
      />

      <ProductSection
        title="New Arrivals"
        products={newArrivalsData?.products}
        isLoading={newArrivalsLoading}
      />

      {/* <ProductSection
        title="Weekly Popular Products"
        products={data?.products}
        isLoading={isLoading}
      /> */}

      <section className="home-services">
        <div className="home-services__header">
          <h2>Your Satisfaction, Our Promise</h2>
          <p>Experience the best with our curated services.</p>
        </div>

        <div className="home-services__grid">
          {services.map((service) => (
            <article key={service.title}>
              <div className="home-services__icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Home;
