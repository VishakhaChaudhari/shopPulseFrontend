import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import axios from "axios";
import {
  AllUsersResponse,
  AuthResponse,
  DeleteUserRequest,
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  ResetPasswordRequest,
  SignupRequest,
  UserResponse,
} from "../../types/api-types";
import { getAuthHeader } from "../../utils/auth";

export const userAPI = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/user/`,
    prepareHeaders: (headers) => {
      const authHeader = getAuthHeader();

      if (authHeader) headers.set("Authorization", authHeader);

      return headers;
    },
  }),
  tagTypes: ["users"],
  endpoints: (builder) => ({
    signup: builder.mutation<AuthResponse, SignupRequest>({
      query: (body) => ({
        url: "signup",
        method: "POST",
        body,
      }),
      invalidatesTags: ["users"],
    }),

    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (body) => ({
        url: "login",
        method: "POST",
        body,
      }),
      invalidatesTags: ["users"],
    }),

    forgotPassword: builder.mutation<MessageResponse, ForgotPasswordRequest>({
      query: (body) => ({
        url: "forgot-password",
        method: "POST",
        body,
      }),
    }),

    resetPassword: builder.mutation<AuthResponse, ResetPasswordRequest>({
      query: ({ token, password }) => ({
        url: `reset-password/${token}`,
        method: "PUT",
        body: { password },
      }),
      invalidatesTags: ["users"],
    }),

    deleteUser: builder.mutation<MessageResponse, DeleteUserRequest>({
      query: ({ userId, adminUserId }) => ({
        url: `${userId}?id=${adminUserId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["users"],
    }),

    allUsers: builder.query<AllUsersResponse, string>({
      query: (id) => `all?id=${id}`,
      providesTags: ["users"],
    }),
  }),
});

export const getUser = async (id: string) => {
  try {
    const { data }: { data: UserResponse } = await axios.get(
      `${import.meta.env.VITE_SERVER}/api/v1/user/${id}`,
      {
        headers: {
          Authorization: getAuthHeader(),
        },
      }
    );

    return data;
  } catch (error) {
    throw error;
  }
};

export const {
  useAllUsersQuery,
  useDeleteUserMutation,
  useForgotPasswordMutation,
  useLoginMutation,
  useResetPasswordMutation,
  useSignupMutation,
} = userAPI;
