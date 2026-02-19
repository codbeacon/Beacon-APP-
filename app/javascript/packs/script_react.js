//script_react.js
import React, { useState } from "react";
import ReactDOM from "react-dom";
import OTPManager from "./Modal/components/OTPManager";
import { AppProvider } from "./Modal/context/AppContext";
import { showSpinner } from "./Modal/utilities/spinner";
import AppScript from "./Components/AppScript";
const isCheckoutOrOrderPage = () => {
  return (
    window.location.href.includes("checkouts") ||
    window.location.href.includes("orders")
  );
};

const InitAppScript = () => {
  if (!window?.COD_KING_INITIALIZED) {
    window.COD_KING_INITIALIZED = true;
    if (isCheckoutOrOrderPage()) {
      const node = document.createElement("div");
      node.id = "birdchime-cod-box";
      // document.body.appendChild(node);
      const mainContent = document
        .querySelector(".main__content")
        .prepend(node);
      // mainContent.querySelector('.step').hidden= true
      ReactDOM.render(<AppScript />, node);
    } else {
      if (document.readyState !== "loading") {
        console.log("document is already ready, just execute code here");
        initializeApp();
      } else {
        document.addEventListener("DOMContentLoaded", function () {
          console.log("document was not ready, place code here");
          initializeApp();
        });
      }
    }
  }
};

// Function to initialize the app
const initializeApp = () => {
  console.log("App is initialized");
  try {
  } catch (error) {
    console.error("Error showing spinner:", error);
  }
  try {
    // Try to find the existing element from the Liquid file
    let existingElement = document.getElementById("codking-otp-login");

    // If the element doesn't exist, create a new one
    if (!existingElement) {
      console.log("Target element not found. Creating a new one.");
      existingElement = document.createElement("div");
      existingElement.id = "codking-otp-login";
      document.body.appendChild(existingElement);
    } else {
      console.log("Using existing HTML structure from Liquid file..");
    }

    // Ensure the target element is indeed a DOM element before rendering
    if (existingElement instanceof HTMLElement) {
      ReactDOM.render(
        <AppProvider>
          <App />
        </AppProvider>,
        existingElement
      );
    } else {
      throw new Error("Target container is not a DOM element.");
    }
  } catch (error) {
    console.error("Error initializing the app:", error);
    return error;
  }
};

// Main App component
const App = () => {
  return (
    <>
      <OTPManager />
    </>
  );
};
export default App;
// Directly call initializeApp to ensure execution
InitAppScript();
//sync session should be called from here parrallel
