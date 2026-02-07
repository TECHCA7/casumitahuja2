import { useState, useEffect } from "react";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

export interface Invoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string | null;
  client_id: string | null;
  subtotal: number;
  tax_amount: number;
  total: number;
  status: string;
  notes: string | null;
  created_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  hsn_sac: string | null;
  quantity: number;
  rate: number;
  tax_rate: number;
  amount: number;
}

const DUMMY_INVOICES: Invoice[] = [
  {
    id: "inv-001",
    invoice_number: "INV-2025-001",
    invoice_date: "2025-01-15",
    due_date: "2025-02-15",
    client_id: "client-001",
    subtotal: 25000,
    tax_amount: 4500,
    total: 29500,
    status: "paid",
    notes: "ITR Filing FY 2024-25",
    created_at: "2025-01-15T10:00:00Z",
  },
  {
    id: "inv-002",
    invoice_number: "INV-2025-002",
    invoice_date: "2025-02-01",
    due_date: "2025-03-01",
    client_id: "client-002",
    subtotal: 50000,
    tax_amount: 9000,
    total: 59000,
    status: "unpaid",
    notes: "Audit & Tax Filing",
    created_at: "2025-02-01T09:30:00Z",
  },
  {
    id: "inv-003",
    invoice_number: "INV-2025-003",
    invoice_date: "2025-03-10",
    due_date: "2025-04-10",
    client_id: "client-003",
    subtotal: 15000,
    tax_amount: 2700,
    total: 17700,
    status: "paid",
    notes: "GST Return Filing",
    created_at: "2025-03-10T14:00:00Z",
  },
  {
    id: "inv-004",
    invoice_number: "INV-2025-004",
    invoice_date: "2025-04-05",
    due_date: "2025-05-05",
    client_id: "client-004",
    subtotal: 35000,
    tax_amount: 6300,
    total: 41300,
    status: "unpaid",
    notes: "Project Report / CMA",
    created_at: "2025-04-05T11:15:00Z",
  },
];

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchInvoices = async () => {
    if (!user) return;
    setTimeout(() => {
      setInvoices(DUMMY_INVOICES);
      setLoading(false);
    }, 200);
  };

  useEffect(() => {
    fetchInvoices();
  }, [user]);

  const generateInvoiceNumber = () => {
    const year = new Date().getFullYear();
    const count = invoices.filter(i => i.invoice_number.includes(year.toString())).length + 1;
    return `INV-${year}-${count.toString().padStart(3, "0")}`;
  };

  const createInvoice = async (
    clientId: string | null,
    items: Omit<InvoiceItem, "id" | "invoice_id">[],
    notes?: string
  ) => {
    if (!user) return null;

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const taxAmount = items.reduce((sum, item) => sum + (item.amount * item.tax_rate / 100), 0);
    const total = subtotal + taxAmount;

    const invoice: Invoice = {
      id: "inv-" + Date.now(),
      invoice_number: generateInvoiceNumber(),
      invoice_date: new Date().toISOString().split("T")[0],
      due_date: null,
      client_id: clientId,
      subtotal,
      tax_amount: taxAmount,
      total,
      status: "unpaid",
      notes: notes || null,
      created_at: new Date().toISOString(),
    };

    setInvoices([invoice, ...invoices]);
    toast({ title: "Invoice Created", description: `Invoice ${invoice.invoice_number} generated` });
    return invoice;
  };

  const updateStatus = async (id: string, status: string) => {
    setInvoices(invoices.map(i => i.id === id ? { ...i, status } : i));
    toast({ title: "Success", description: "Invoice status updated" });
    return true;
  };

  const deleteInvoice = async (id: string) => {
    setInvoices(invoices.filter(i => i.id !== id));
    toast({ title: "Success", description: "Invoice deleted" });
    return true;
  };

  const getPendingCount = () => invoices.filter(i => i.status === "unpaid").length;
  const getMonthlyRevenue = () => {
    const thisMonth = new Date().getMonth();
    return invoices
      .filter(i => new Date(i.invoice_date).getMonth() === thisMonth && i.status === "paid")
      .reduce((sum, i) => sum + Number(i.total), 0);
  };

  return { invoices, loading, createInvoice, updateStatus, deleteInvoice, getPendingCount, getMonthlyRevenue, refetch: fetchInvoices };
}
