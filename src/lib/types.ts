// Result returned by mutating server actions.
export type ActionResult = { ok: boolean; error?: string };

// Serialized transaction shape passed from server components to client components.
export type TxnView = {
  id: string;
  type: "expense" | "income";
  amount: number;
  category: string;
  note: string | null;
  dateISO: string; // "YYYY-MM-DD"
};
