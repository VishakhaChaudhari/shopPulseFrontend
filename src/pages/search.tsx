import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiSearch } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/product-card";
import FilterSelect from "../components/filter-select";
import { Skeleton } from "../components/loader";
import {
  useCategoriesQuery,
  useSearchProductsQuery,
} from "../redux/api/productAPI";
import { addToCart } from "../redux/reducer/cartReducer";
import { CustomError } from "../types/api-types";
import { CartItem } from "../types/types";

const DEFAULT_MAX_PRICE = 200000;
const DEBOUNCE_DELAY_MS = 400;

const Search = () => {
  const [searchParams] = useSearchParams();

  const {
    data: categoriesResponse,
    isError,
    error,
  } = useCategoriesQuery("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState("");
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX_PRICE);
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState(DEFAULT_MAX_PRICE);
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const categoryParam = searchParams.get("category");
    if (!categoryParam || !categoriesResponse?.categories.length) return;

    const normalize = (str: string) =>
      str.toLowerCase().replace(/&&/g, "&").replace(/\s+/g, " ").trim();

    const normalizedParam = normalize(categoryParam);

    const matchedCategory = categoriesResponse.categories.find(
      (item) =>
        item._id === categoryParam ||
        normalize(item.name) === normalizedParam ||
        normalize(item.name).includes(normalizedParam) ||
        normalizedParam.includes(normalize(item.name))
    );

    if (matchedCategory) {
      setCategory(matchedCategory._id);
      setPage(1);
    }
  }, [categoriesResponse, searchParams]);

  useEffect(() => {
    if (search === debouncedSearch && maxPrice === debouncedMaxPrice) return;

    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setDebouncedMaxPrice(maxPrice);
      setPage(1);
    }, DEBOUNCE_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [search, maxPrice, debouncedSearch, debouncedMaxPrice]);

  const {
    isLoading: productLoading,
    data: searchedData,
    isError: productIsError,
    error: productError,
  } = useSearchProductsQuery({
    search: debouncedSearch,
    sort,
    category,
    page,
    price: debouncedMaxPrice,
  });

  const dispatch = useDispatch();

  useEffect(() => {
    if (isError) {
      const err = error as CustomError;
      toast.error(err.data.message);
    }
  }, [isError, error]);

  useEffect(() => {
    if (productIsError) {
      const err = productError as CustomError;
      toast.error(err.data.message);
    }
  }, [productIsError, productError]);

  const addToCartHandler = (cartItem: CartItem) => {
    if (cartItem.stock < 1) return toast.error("Out of Stock");
    dispatch(addToCart(cartItem));
    toast.success("Added to cart");
  };

  const isPrevPage = page > 1;
  const isNextPage = searchedData ? page < searchedData.totalPage : false;

  const hasActiveFilters =
    sort !== "" || category !== "" || maxPrice !== DEFAULT_MAX_PRICE;

  const resetFilters = () => {
    setSort("");
    setCategory("");
    setMaxPrice(DEFAULT_MAX_PRICE);
    setDebouncedMaxPrice(DEFAULT_MAX_PRICE);
    setPage(1);
  };

  const sortOptions = [
    { value: "", label: "Default" },
    { value: "asc", label: "Price: Low to High" },
    { value: "desc", label: "Price: High to Low" },
  ];

  const categoryOptions = [
    { value: "", label: "All categories" },
    ...(categoriesResponse?.categories.map((item) => ({
      value: item._id,
      label: item.name,
    })) ?? []),
  ];

  return (
    <div className="product-search-page">
      <aside className="search-filters">
        <h2>Filters</h2>

        <label className="search-filters__field">
          <span>Sort by</span>
          <FilterSelect
            value={sort}
            options={sortOptions}
            placeholder="Default"
            onChange={(value) => {
              setSort(value);
              setPage(1);
            }}
          />
        </label>

        <label className="search-filters__field">
          <span>Max price: ₹{maxPrice.toLocaleString("en-IN")}</span>
          <input
            type="range"
            min={100}
            max={DEFAULT_MAX_PRICE}
            step={100}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
          />
        </label>

        <label className="search-filters__field">
          <span>Category</span>
          <FilterSelect
            value={category}
            options={categoryOptions}
            placeholder="All categories"
            onChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
          />
        </label>

        <button
          type="button"
          className="search-filters__reset"
          disabled={!hasActiveFilters}
          onClick={resetFilters}
        >
          Reset filters
        </button>
      </aside>

      <main className="search-main">
        <div className="search-main__header">
          <div>
            <h1>Products</h1>
            {!productLoading && searchedData && (
              <p>{searchedData.products.length} products found</p>
            )}
          </div>
        </div>

        <label className="search-bar">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        {productLoading ? (
          <div className="search-product-list">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} width="100%" length={4} height="18rem" />
            ))}
          </div>
        ) : searchedData?.products.length ? (
          <div className="search-product-list">
            {searchedData.products.map((i) => (
              <ProductCard
                key={i._id}
                productId={i._id}
                name={i.name}
                price={i.price}
                stock={i.stock}
                handler={addToCartHandler}
                photos={i.photos}
              />
            ))}
          </div>
        ) : (
          <p className="search-empty">No products match your filters.</p>
        )}

        {searchedData && searchedData.totalPage > 1 && (
          <nav className="search-pagination" aria-label="Product pagination">
            <button
              type="button"
              disabled={!isPrevPage}
              onClick={() => setPage((prev) => prev - 1)}
            >
              Prev
            </button>
            <span>
              Page {page} of {searchedData.totalPage}
            </span>
            <button
              type="button"
              disabled={!isNextPage}
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
            </button>
          </nav>
        )}
      </main>
    </div>
  );
};

export default Search;
