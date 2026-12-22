import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Price } from "../components/product";
import { StoreProvider } from "../components/provider";
import { Header } from "../components/shell";
const html = renderToStaticMarkup(
  React.createElement(StoreProvider, null, React.createElement(Header)),
);
assert.match(html, /Summer Edit/);
assert.match(
  renderToStaticMarkup(React.createElement(Price, { paise: 99900 })),
  /999/,
);
console.log("Store shell and price passed");
