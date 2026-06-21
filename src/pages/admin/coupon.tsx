import { FormEvent, useEffect, useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { numberInputValue, parseNumberInput } from "../../utils/features";

const CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const NUMBERS = "1234567890";
const SYMBOLS = "!@#$%^&*()_+";

const Coupon = () => {
  const [length, setLength] = useState(8);
  const [includeText, setIncludeText] = useState("");
  const [includeNumbers, setIncludeNumbers] = useState(false);
  const [includeCharacters, setIncludeCharacters] = useState(false);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [copied, setCopied] = useState(false);

  const copyHandler = async (text: string) => {
    await window.navigator.clipboard.writeText(text);
    setCopied(true);
  };

  useEffect(() => {
    setCopied(false);
  }, [coupon]);

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!includeNumbers && !includeCharacters && !includeSymbols) {
      return alert("Please Select One At Least");
    }

    let result = includeText || "";
    const remainingLength = length - result.length;

    for (let i = 0; i < remainingLength; i++) {
      let pool = "";
      if (includeCharacters) pool += CHARACTERS;
      if (includeNumbers) pool += NUMBERS;
      if (includeSymbols) pool += SYMBOLS;

      const randomIndex = ~~(Math.random() * pool.length);
      result += pool[randomIndex];
    }

    setCoupon(result);
  };

  return (
    <div className="admin-container">
      <AdminSidebar />
      <main className="admin-form-page admin-coupon-page">
        <div className="admin-form-page__header">
          <div>
            <h1>Coupon</h1>
            <p>Generate random coupon codes for your store</p>
          </div>
        </div>

        <article className="admin-form-card admin-coupon-card">
          <form onSubmit={submitHandler}>
            <h2>Code Generator</h2>

            <div className="form-row">
              <div className="form-group half">
                <label htmlFor="coupon-text">Text to include</label>
                <input
                  id="coupon-text"
                  type="text"
                  placeholder="e.g. SAVE"
                  value={includeText}
                  onChange={(e) => setIncludeText(e.target.value)}
                  maxLength={length}
                />
              </div>

              <div className="form-group half">
                <label htmlFor="coupon-length">Coupon length</label>
                <input
                  id="coupon-length"
                  type="number"
                  placeholder="8"
                  value={numberInputValue(length)}
                  onChange={(e) => setLength(parseNumberInput(e.target.value))}
                  min={8}
                  max={25}
                />
              </div>
            </div>

            <fieldset className="coupon-options">
              <legend>Include</legend>
              <label className="coupon-options__item">
                <input
                  type="checkbox"
                  checked={includeNumbers}
                  onChange={() => setIncludeNumbers((prev) => !prev)}
                />
                <span>Numbers</span>
              </label>
              <label className="coupon-options__item">
                <input
                  type="checkbox"
                  checked={includeCharacters}
                  onChange={() => setIncludeCharacters((prev) => !prev)}
                />
                <span>Characters</span>
              </label>
              <label className="coupon-options__item">
                <input
                  type="checkbox"
                  checked={includeSymbols}
                  onChange={() => setIncludeSymbols((prev) => !prev)}
                />
                <span>Symbols</span>
              </label>
            </fieldset>

            <button className="submit-btn" type="submit">
              Generate
            </button>
          </form>

          {coupon && (
            <div className="coupon-result">
              <span className="coupon-result__label">Generated code</span>
              <div className="coupon-result__box">
                <code>{coupon}</code>
                <button
                  type="button"
                  className="coupon-result__copy"
                  onClick={() => copyHandler(coupon)}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          )}
        </article>
      </main>
    </div>
  );
};

export default Coupon;
