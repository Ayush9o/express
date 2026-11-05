import { Request, Response } from "express";
import { ApiResponse } from "../types/api.type";
import { UserDocument } from "../model/User.model";
import * as userService from "../services/user.service";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/appError";
export const getUsers = asyncHandler(
  async (req: Request, res: Response<ApiResponse<UserDocument[]>>) => {
    const users = await userService.listUser();

    res.status(200).json({
      success: true,
      data: users,
    });
  },
);

export const getUser = asyncHandler(
  async (req: Request, res: Response<ApiResponse<UserDocument>>) => {
    const user = await userService.getUserId(req.params.id);

    if (!user) {
      throw new AppError("user not found", 404);
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  },
);

export const postUser = asyncHandler(
  async (req: Request, res: Response<ApiResponse<UserDocument>>) => {
    const user = await userService.createUser({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role: req.body.role,
      avatarUrl: req.body.avatarUrl,
      isVerified: req.body.isVerified,
    });

    res.status(201).json({
      success: true,
      data: user,
      message: "User created successfully",
    });
  },
);

export const putUser = asyncHandler(
  async (req: Request, res: Response<ApiResponse<UserDocument>>) => {
    const user = await userService.updateUser(req.params.id, {
      name: req.body.name,
      password: req.body.password,
      role: req.body.role,
      avatarUrl: req.body.avatarUrl,
      isVerified: req.body.isVerified,
    });

    if (!user) {
      throw new AppError("user not found", 404);
    }

    res.status(200).json({
      success: true,
      data: user,
      message: "User updated successfully",
    });
  },
);

export const deleteUser = asyncHandler(
  async (req: Request, res: Response<ApiResponse<UserDocument>>) => {
    const user = await userService.deleteUser(req.params.id);

    if (!user) {
      throw new AppError("user not found", 404);
    }

    res.status(200).json({
      success: true,
      data: user,
      message: "User deleted successfully",
    });
  },
);
