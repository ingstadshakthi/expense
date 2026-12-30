"use server";

import { getUser } from "@/controllers/user";
import { revalidatePath } from "next/cache";
import { logger } from "@/lib/logger";
import { getErrorMessage } from "@/lib/utils";
import {
  getUserExpenseTypes as getUserExpenseTypesService,
  type ExpenseTypeDTO,
  deleteExpenseType,
  upsertExpenseType,
  getUserPaymentTypes as getUserPaymentTypesService,
  type PaymentTypeDTO,
  deletePaymentType,
  upsertPaymentType,
} from "./service";
import { ActionResponse } from "@/types/response";
import mongoose from "mongoose";

export async function getUserExpenseTypes() {
  const user = await getUser();
  if (!user) return [];
  return getUserExpenseTypesService(new mongoose.Types.ObjectId(user.id));
}

export async function onExpenseTypeDelete(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser();
    if (!user) return { success: false, message: "Unauthorized" };

    const result = await deleteExpenseType(id, new mongoose.Types.ObjectId(user.id));
    if (result.success) revalidatePath("/profile/expense");

    return result;
  } catch (error) {
    logger.error(`Delete failed: ${getErrorMessage(error)}`);
    return { success: false, message: "Expense type deletion failed" };
  }
}

export async function onExpenseTypeUpsert(
  data: { name: string; color: string },
  id?: string
): Promise<ActionResponse> {
  try {
    const user = await getUser();
    if (!user) return { success: false, message: "Unauthorized" };

    const result = await upsertExpenseType(new mongoose.Types.ObjectId(user.id), data, id);
    if (result.success) revalidatePath("/profile/expense");

    return result;
  } catch (error) {
    logger.error(`Upsert failed: ${getErrorMessage(error)}`);
    return { success: false, message: "Expense type upsert failed" };
  }
}

export async function getUserPaymentTypes() {
  const user = await getUser();
  if (!user) return [];
  return getUserPaymentTypesService(new mongoose.Types.ObjectId(user.id));
}

export async function onPaymentTypeDelete(id: string): Promise<ActionResponse> {
  try {
    const user = await getUser();
    if (!user) return { success: false, message: "Unauthorized" };

    const result = await deletePaymentType(id, new mongoose.Types.ObjectId(user.id));
    if (result.success) revalidatePath("/profile/payment");

    return result;
  } catch (error) {
    logger.error(`Delete failed: ${getErrorMessage(error)}`);
    return { success: false, message: "Payment type deletion failed" };
  }
}

export async function onPaymentTypeUpsert(
  data: { name: string; color: string },
  id?: string
): Promise<ActionResponse> {
  try {
    const user = await getUser();
    if (!user) return { success: false, message: "Unauthorized" };

    const result = await upsertPaymentType(new mongoose.Types.ObjectId(user.id), data, id);
    if (result.success) revalidatePath("/profile/payment");

    return result;
  } catch (error) {
    logger.error(`Upsert failed: ${getErrorMessage(error)}`);
    return { success: false, message: "Payment type upsert failed" };
  }
}

export async function getUserExpensePaymentDetails(): Promise<
  [ExpenseTypeDTO[], PaymentTypeDTO[], boolean]
> {
  const user = await getUser();
  if (!user) return [[], [], false];

  const userId = new mongoose.Types.ObjectId(user.id);
  const [expenseTypes, paymentTypes] = await Promise.all([
    getUserExpenseTypesService(userId),
    getUserPaymentTypesService(userId),
  ]);
  return [expenseTypes, paymentTypes, user.allowFutureExpenses ?? false];
}
