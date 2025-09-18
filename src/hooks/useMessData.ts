"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { Expense, MealEntry, MemberProfile, Mess, MealRatePoint } from "@/types";
import {
  listenToExpenses,
  listenToMealEntries,
  listenToMembers,
  listenToNotifications,
  fetchMealRateHistory,
} from "@/lib/firebase/services";

interface UseMessDataResult {
  mess?: Mess;
  members: MemberProfile[];
  expenses: Expense[];
  meals: MealEntry[];
  notifications: { id: string; message: string; type: string; dueDate?: string }[];
  mealHistory: MealRatePoint[];
  loading: boolean;
}

export const useMessData = (messId?: string): UseMessDataResult => {
  const [mess, setMess] = useState<Mess>();
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [notifications, setNotifications] = useState<{
    id: string;
    message: string;
    type: string;
    dueDate?: string;
  }[]>([]);
  const [mealHistory, setMealHistory] = useState<MealRatePoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!messId) {
      setMess(undefined);
      setMembers([]);
      setExpenses([]);
      setMeals([]);
      setNotifications([]);
      setMealHistory([]);
      setLoading(false);
      return;
    }

    const messRef = doc(db, "messes", messId);
    setLoading(true);
    let active = true;

    const unsubMess = onSnapshot(messRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as Mess;
        setMess({ ...data, id: snapshot.id });
        fetchMealRateHistory(messId).then((history) => {
          if (active) {
            setMealHistory(history);
          }
        });
      }
      setLoading(false);
    });

    const unsubMembers = listenToMembers(messId, setMembers);
    const unsubExpenses = listenToExpenses(messId, setExpenses);
    const unsubMeals = listenToMealEntries(messId, setMeals);
    const unsubNotifications = listenToNotifications(messId, setNotifications);

    return () => {
      active = false;
      unsubMess();
      unsubMembers();
      unsubExpenses();
      unsubMeals();
      unsubNotifications();
    };
  }, [messId]);

  return { mess, members, expenses, meals, notifications, mealHistory, loading };
};
