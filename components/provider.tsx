"use client";
import { ShoppingProvider } from "./shopping";

import React, { useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "../lib/api";
export function StoreProvider({
  children,
  demo,
}: {
  children: React.ReactNode;
  demo?: boolean;
}) {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <ShoppingProvider storageKey={demo ? "form-demo-v1" : "form-shop-v1"}>
        {children}
      </ShoppingProvider>
    </Provider>
  );
}
