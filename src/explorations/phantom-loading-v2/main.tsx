import React from "react";
import ReactDOM from "react-dom/client";
import PhantomLoadingV2 from "./PhantomLoadingV2";
import "../shared/fonts.css";
import "../shared/llumen-design-system.css";
import "./phantom-loading-v2.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PhantomLoadingV2 />
  </React.StrictMode>
);
