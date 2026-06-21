import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  AllDiscountResponse,
  MessageResponse,
  SingleDiscountResponse,
} from "../../types/api-types";
import { getAuthHeader } from "../../utils/auth";

type CouponPayload = {
  adminId: string;
  code: string;
  amount: number;
};

type CouponIdPayload = {
  adminId: string;
  couponId: string;
};

export const discountApi = createApi({
  reducerPath: "discountApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/payment/coupon/`,
    prepareHeaders: (headers) => {
      const authHeader = getAuthHeader();

      if (authHeader) headers.set("Authorization", authHeader);

      return headers;
    },
  }),
  tagTypes: ["coupons"],
  endpoints: (builder) => ({
    allCoupons: builder.query<AllDiscountResponse, string>({
      query: (id) => `all?id=${id}`,
      providesTags: ["coupons"],
    }),
    couponDetails: builder.query<
      SingleDiscountResponse,
      { adminId: string; couponId: string }
    >({
      query: ({ adminId, couponId }) => `${couponId}?id=${adminId}`,
    }),
    createCoupon: builder.mutation<MessageResponse, CouponPayload>({
      query: ({ adminId, code, amount }) => ({
        url: `new?id=${adminId}`,
        method: "POST",
        body: { code, amount },
      }),
      invalidatesTags: ["coupons"],
    }),
    updateCoupon: builder.mutation<MessageResponse, CouponIdPayload & CouponPayload>({
      query: ({ adminId, couponId, code, amount }) => ({
        url: `${couponId}?id=${adminId}`,
        method: "PUT",
        body: { code, amount },
      }),
      invalidatesTags: ["coupons"],
    }),
    deleteCoupon: builder.mutation<MessageResponse, CouponIdPayload>({
      query: ({ adminId, couponId }) => ({
        url: `${couponId}?id=${adminId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["coupons"],
    }),
  }),
});

export const {
  useAllCouponsQuery,
  useCouponDetailsQuery,
  useCreateCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
} = discountApi;
