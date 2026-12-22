import { configureStore } from "@reduxjs/toolkit";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { useDispatch, useSelector } from "react-redux";
import { z } from "zod";
import {
  CategoryTree,
  Products,
  ProductDetail,
  Store,
  type Filters,
} from "./contracts";
const origin = process.env.NEXT_PUBLIC_API_ORIGIN || "http://127.0.0.1:4000";
export function normalize(f: Filters) {
  return {
    q: f.q?.trim().toLowerCase() || undefined,
    size: f.size?.trim().toUpperCase() || undefined,
    category: f.category?.trim().toLowerCase() || undefined,
    cursor: f.cursor || undefined,
    limit: f.limit || 12,
  };
}
const request = fetchBaseQuery({ baseUrl: origin + "/v1/", timeout: 6500 });
export const baseApi = createApi({
  baseQuery: request,
  tagTypes: [
    "Product",
    "Catalogue",
    "Cart",
    "Profile",
    "Address",
    "Order",
    "Stock",
    "Review",
  ],
  endpoints: () => ({}),
});
function decode<T>(schema: z.ZodType<T>) {
  return (data: unknown) => schema.parse(data);
}
export const api = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getStore: b.query<z.infer<typeof Store>, void>({
      query: () => "store",
      transformResponse: decode(Store),
    }),
    getCategories: b.query<z.infer<typeof CategoryTree>, void>({
      query: () => "categories",
      transformResponse: decode(CategoryTree),
      providesTags: ["Catalogue"],
    }),
    getProducts: b.query<z.infer<typeof Products>, Filters>({
      query: (f) => ({ url: "products", params: normalize(f) }),
      serializeQueryArgs: ({ queryArgs }) => normalize(queryArgs),
      transformResponse: decode(Products),
      providesTags: (r) => [
        "Catalogue",
        ...(r?.items.map((i) => ({ type: "Product" as const, id: i.slug })) ??
          []),
      ],
    }),
    getProduct: b.query<ProductDetail, string>({
      query: (slug) => "products/" + encodeURIComponent(slug),
      transformResponse: decode(ProductDetail),
      providesTags: (_, __, slug) => [{ type: "Product", id: slug }],
    }),
  }),
});
export const {
  useGetStoreQuery,
  useGetProductsQuery,
  useGetCategoriesQuery,
  useGetProductQuery,
} = api;
export function makeStore() {
  return configureStore({
    reducer: { [api.reducerPath]: api.reducer },
    middleware: (g) => g().concat(api.middleware),
  });
}
export type AppStore = ReturnType<typeof makeStore>;
export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector =
  useSelector.withTypes<ReturnType<AppStore["getState"]>>();
