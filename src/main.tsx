import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import App from "./App";
import { store } from "./redux/store";
import "./styles/app.scss";
import axios from "axios";
import { getAuthHeader } from "./utils/auth";

// Automatically add the Authorization header to all Axios calls if logged in
axios.interceptors.request.use((config) => {
  const authHeader = getAuthHeader();
  if (authHeader && !config.headers.Authorization) {
    config.headers.Authorization = authHeader;
  }
  return config;
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);

