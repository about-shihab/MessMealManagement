"use client";

import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type {
  Expense,
  FixedCosts,
  MealEntry,
  MealRatePoint,
  MealRestriction,
  MemberProfile,
  Mess,
  MonthlyReport,
} from "@/types";

type Unsubscribe = () => void;

export interface CreateMessPayload {
  name: string;
  managerUid: string;
  managerEmail: string;
  managerDisplayName: string;
  defaultLanguage: string;
}

export const createMess = async ({
  name,
  managerUid,
  managerEmail,
  managerDisplayName,
  defaultLanguage,
}: CreateMessPayload) => {
  const messRef = doc(collection(db, "messes"));
  const now = serverTimestamp();

  await setDoc(messRef, {
    name,
    managerId: managerUid,
    members: [managerUid],
    invites: [],
    createdAt: now,
    defaultMealStatus: "open",
    defaultLanguage,
  });

  const memberDoc = doc(collection(messRef, "members"), managerUid);
  await setDoc(memberDoc, {
    uid: managerUid,
    email: managerEmail,
    displayName: managerDisplayName,
    role: "manager",
    inviteStatus: "accepted",
    fixedCosts: {
      rent: 0,
      utilities: 0,
      maid: 0,
      others: 0,
      total: 0,
    },
    marketDates: [],
    createdAt: now,
  });

  await setDoc(doc(db, "users", managerUid), {
    uid: managerUid,
    email: managerEmail,
    displayName: managerDisplayName,
    messId: messRef.id,
    role: "manager",
    createdAt: now,
  });

  return messRef.id;
};

export const inviteMember = async (
  messId: string,
  email: string,
  managerUid: string,
) => {
  const messRef = doc(db, "messes", messId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(messRef);
    if (!snap.exists()) {
      throw new Error("Mess not found");
    }
    const data = snap.data() as Mess;
    if (data.managerId !== managerUid) {
      throw new Error("Only the manager can invite members");
    }

    const invites = (data.invites || []).map((item) => item.toLowerCase());
    if (invites.includes(email.toLowerCase())) {
      throw new Error("Member already invited");
    }

    tx.update(messRef, { invites: arrayUnion(email.toLowerCase()) });
  });
};

export const acceptInvite = async (
  messId: string,
  user: { uid: string; email: string; displayName: string },
) => {
  const messRef = doc(db, "messes", messId);
  const memberRef = doc(collection(messRef, "members"), user.uid);

  await runTransaction(db, async (tx) => {
    const messSnap = await tx.get(messRef);
    if (!messSnap.exists()) {
      throw new Error("Mess not found");
    }
    const messData = messSnap.data() as Mess;
    const lowerEmail = user.email.toLowerCase();
    const invites = messData.invites || [];
    if (!invites.map((item) => item.toLowerCase()).includes(lowerEmail)) {
      throw new Error("You do not have an invite to this mess");
    }

    tx.update(messRef, {
      invites: invites.filter((item) => item.toLowerCase() !== lowerEmail),
      members: arrayUnion(user.uid),
    });

    tx.set(memberRef, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: "member",
      inviteStatus: "accepted",
      fixedCosts: {
        rent: 0,
        utilities: 0,
        maid: 0,
        others: 0,
        total: 0,
      },
      marketDates: [],
      joinedAt: serverTimestamp(),
    });

    tx.set(doc(db, "users", user.uid), {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      messId,
      role: "member",
      updatedAt: serverTimestamp(),
    }, { merge: true });
  });
};

export const transferManagerRole = async (
  messId: string,
  newManagerUid: string,
  requesterUid: string,
) => {
  const messRef = doc(db, "messes", messId);
  const newManagerRef = doc(collection(messRef, "members"), newManagerUid);

  await runTransaction(db, async (tx) => {
    const messSnap = await tx.get(messRef);
    if (!messSnap.exists()) {
      throw new Error("Mess not found");
    }
    const messData = messSnap.data() as Mess;
    if (messData.managerId !== requesterUid) {
      throw new Error("Only the current manager can transfer the role");
    }

    const memberSnap = await tx.get(newManagerRef);
    if (!memberSnap.exists()) {
      throw new Error("Target member not found");
    }

    tx.update(messRef, { managerId: newManagerUid });
    tx.update(newManagerRef, { role: "manager" });
    const previousManagerRef = doc(collection(messRef, "members"), requesterUid);
    tx.update(previousManagerRef, { role: "member" });
    tx.set(
      doc(db, "users", requesterUid),
      { role: "member", updatedAt: serverTimestamp() },
      { merge: true },
    );
    tx.set(
      doc(db, "users", newManagerUid),
      { role: "manager", updatedAt: serverTimestamp() },
      { merge: true },
    );
  });
};

export const setMemberFixedCosts = async (
  messId: string,
  memberUid: string,
  fixedCosts: FixedCosts,
  requesterUid: string,
) => {
  const messRef = doc(db, "messes", messId);
  const memberRef = doc(collection(messRef, "members"), memberUid);

  await runTransaction(db, async (tx) => {
    const messSnap = await tx.get(messRef);
    if (!messSnap.exists()) {
      throw new Error("Mess not found");
    }
    const messData = messSnap.data() as Mess;
    if (messData.managerId !== requesterUid) {
      throw new Error("Only the manager can update fixed costs");
    }
    const memberSnap = await tx.get(memberRef);
    if (!memberSnap.exists()) {
      throw new Error("Member not found");
    }
    tx.update(memberRef, { fixedCosts });
  });
};

export const setMealRestrictionRange = async (
  messId: string,
  restriction: MealRestriction | null,
  requesterUid: string,
) => {
  const messRef = doc(db, "messes", messId);
  await runTransaction(db, async (tx) => {
    const messSnap = await tx.get(messRef);
    if (!messSnap.exists()) {
      throw new Error("Mess not found");
    }
    const messData = messSnap.data() as Mess;
    if (messData.managerId !== requesterUid) {
      throw new Error("Only the manager can restrict meals");
    }

    tx.update(messRef, { restrictedRange: restriction || null });
  });
};

export const setMemberMarketDates = async (
  messId: string,
  memberUid: string,
  dates: string[],
  requesterUid: string,
) => {
  const messRef = doc(db, "messes", messId);
  const memberRef = doc(collection(messRef, "members"), memberUid);

  await runTransaction(db, async (tx) => {
    const messSnap = await tx.get(messRef);
    if (!messSnap.exists()) {
      throw new Error("Mess not found");
    }
    const messData = messSnap.data() as Mess;
    if (messData.managerId !== requesterUid) {
      throw new Error("Only the manager can assign market dates");
    }
    const memberSnap = await tx.get(memberRef);
    if (!memberSnap.exists()) {
      throw new Error("Member not found");
    }
    tx.update(memberRef, { marketDates: dates });
  });
};

export const addExpense = async (
  messId: string,
  payload: Omit<Expense, "id" | "createdAt">,
) => {
  const collectionRef = collection(db, "messes", messId, "expenses");
  await addDoc(collectionRef, {
    ...payload,
    createdAt: serverTimestamp(),
  });
};

export const upsertMealEntry = async (
  messId: string,
  entry: Omit<MealEntry, "id">,
) => {
  const mealDocId = `${entry.userId}_${entry.date}`;
  const mealDoc = doc(db, "messes", messId, "meals", mealDocId);
  await setDoc(
    mealDoc,
    {
      userId: entry.userId,
      date: entry.date,
      mealCount: entry.mealCount,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
};

export const listenToMembers = (
  messId: string,
  callback: (members: MemberProfile[]) => void,
): Unsubscribe => {
  const membersRef = collection(db, "messes", messId, "members");
  const q = query(membersRef, orderBy("displayName"));
  return onSnapshot(q, (snapshot) => {
    const members = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        uid: data.uid,
        email: data.email,
        displayName: data.displayName,
        role: data.role,
        inviteStatus: data.inviteStatus,
        fixedCosts: data.fixedCosts,
        marketDates: data.marketDates || [],
      } as MemberProfile;
    });
    callback(members);
  });
};

export const listenToExpenses = (
  messId: string,
  callback: (expenses: Expense[]) => void,
): Unsubscribe => {
  const expensesRef = collection(db, "messes", messId, "expenses");
  const q = query(expensesRef, orderBy("date", "desc"), limit(50));
  return onSnapshot(q, (snapshot) => {
    const expenses = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        userId: data.userId,
        amount: data.amount,
        category: data.category,
        note: data.note,
        date: data.date,
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
      } as Expense;
    });
    callback(expenses);
  });
};

export const listenToMealEntries = (
  messId: string,
  callback: (entries: MealEntry[]) => void,
): Unsubscribe => {
  const mealsRef = collection(db, "messes", messId, "meals");
  const q = query(mealsRef, orderBy("date", "desc"));
  return onSnapshot(q, (snapshot) => {
    const meals = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        userId: data.userId,
        date: data.date,
        mealCount: data.mealCount,
      } as MealEntry;
    });
    callback(meals);
  });
};

export const fetchMealRateHistory = async (
  messId: string,
): Promise<MealRatePoint[]> => {
  const expensesSnap = await getDocs(collection(db, "messes", messId, "expenses"));
  const mealsSnap = await getDocs(collection(db, "messes", messId, "meals"));

  const expensesByMonth = new Map<string, number>();
  const mealsByMonth = new Map<string, number>();

  expensesSnap.forEach((docSnap) => {
    const data = docSnap.data();
    const month = data.date.slice(0, 7);
    const total = expensesByMonth.get(month) || 0;
    expensesByMonth.set(month, total + Number(data.amount || 0));
  });

  mealsSnap.forEach((docSnap) => {
    const data = docSnap.data();
    const month = data.date.slice(0, 7);
    const total = mealsByMonth.get(month) || 0;
    mealsByMonth.set(month, total + Number(data.mealCount || 0));
  });

  const months = Array.from(new Set([...expensesByMonth.keys(), ...mealsByMonth.keys()])).sort();
  return months.map((month) => {
    const totalExpenses = expensesByMonth.get(month) || 0;
    const totalMeals = mealsByMonth.get(month) || 0;
    const rate = totalMeals ? Number((totalExpenses / totalMeals).toFixed(2)) : 0;
    return { date: month, rate, totalMeals, totalExpenses };
  });
};

export const generateMonthlyReport = async (
  messId: string,
  month: string,
): Promise<MonthlyReport> => {
  const expensesRef = collection(db, "messes", messId, "expenses");
  const mealsRef = collection(db, "messes", messId, "meals");

  const expensesQuery = query(
    expensesRef,
    where("date", ">=", `${month}-01`),
    where("date", "<=", `${month}-31`),
  );
  const mealsQuery = query(
    mealsRef,
    where("date", ">=", `${month}-01`),
    where("date", "<=", `${month}-31`),
  );

  const [expensesSnap, mealsSnap] = await Promise.all([
    getDocs(expensesQuery),
    getDocs(mealsQuery),
  ]);

  let totalExpenses = 0;
  expensesSnap.forEach((docSnap) => {
    totalExpenses += Number(docSnap.data().amount || 0);
  });

  let totalMeals = 0;
  mealsSnap.forEach((docSnap) => {
    totalMeals += Number(docSnap.data().mealCount || 0);
  });

  const mealRate = totalMeals ? Number((totalExpenses / totalMeals).toFixed(2)) : 0;

  const report: MonthlyReport = {
    id: `${messId}_${month}`,
    month,
    generatedAt: new Date().toISOString(),
    totalMeals,
    totalExpenses,
    mealRate,
  };

  const reportsRef = collection(db, "messes", messId, "reports");
  await setDoc(doc(reportsRef, month), report);
  return report;
};

export const listenToNotifications = (
  messId: string,
  callback: (notifications: { message: string; type: string; dueDate?: string }[]) => void,
): Unsubscribe => {
  const notificationsRef = collection(db, "messes", messId, "notifications");
  const q = query(notificationsRef, orderBy("dueDate", "asc"));
  return onSnapshot(q, (snapshot) => {
    callback(
      snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          message: data.message,
          type: data.type,
          dueDate: data.dueDate,
        };
      }),
    );
  });
};

export const createNotification = async (
  messId: string,
  notification: { message: string; type: string; dueDate?: string },
) => {
  await addDoc(collection(db, "messes", messId, "notifications"), {
    ...notification,
    createdAt: serverTimestamp(),
    resolved: false,
  });
};

export const getDashboardSnapshot = async (messId: string) => {
  const messSnap = await getDoc(doc(db, "messes", messId));
  if (!messSnap.exists()) {
    throw new Error("Mess not found");
  }
  const messData = messSnap.data();
  const membersSnap = await getDocs(collection(db, "messes", messId, "members"));
  const expensesSnap = await getDocs(collection(db, "messes", messId, "expenses"));
  const mealsSnap = await getDocs(collection(db, "messes", messId, "meals"));

  const members = membersSnap.docs.map((docSnap) => docSnap.data());
  const totalFixedCosts = members.reduce((sum, member) => {
    const fixed = member.fixedCosts;
    if (!fixed) return sum;
    return sum + Number(fixed.total || 0);
  }, 0);

  let totalExpenses = 0;
  expensesSnap.forEach((docSnap) => {
    totalExpenses += Number(docSnap.data().amount || 0);
  });

  let totalMeals = 0;
  mealsSnap.forEach((docSnap) => {
    totalMeals += Number(docSnap.data().mealCount || 0);
  });

  const mealRate = totalMeals ? Number((totalExpenses / totalMeals).toFixed(2)) : 0;

  return {
    mess: messData,
    members,
    totals: {
      totalFixedCosts,
      totalExpenses,
      totalMeals,
      mealRate,
    },
  };
};

