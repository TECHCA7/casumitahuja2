import { useState, useEffect } from "react";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

export interface Client {
  id: string;
  name: string;
  pan: string | null;
  email: string | null;
  mobile: string | null;
  client_type: string;
  assessment_year: string | null;
  address: string | null;
  client_code: string | null;
  created_at: string;
}

export interface ClientDocument {
  id: string;
  client_id: string;
  document_type: string;
  file_name: string;
  file_url: string;
  created_at: string;
}

const DUMMY_CLIENTS: Client[] = [
  {
    id: "client-001",
    name: "Rajesh Kumar Sharma",
    pan: "ABCPS1234K",
    email: "rajesh.sharma@email.com",
    mobile: "9876543210",
    client_type: "Individual",
    assessment_year: "2025-26",
    address: "12, MG Road, New Delhi - 110001",
    client_code: "RKS001",
    created_at: "2025-01-15T10:00:00Z",
  },
  {
    id: "client-002",
    name: "Priya Enterprises Pvt Ltd",
    pan: "AABCP5678L",
    email: "priya.enterprises@email.com",
    mobile: "9988776655",
    client_type: "Company",
    assessment_year: "2025-26",
    address: "45, Sector 18, Noida - 201301",
    client_code: "PE002",
    created_at: "2025-02-01T09:30:00Z",
  },
  {
    id: "client-003",
    name: "Amit Gupta",
    pan: "BFHPG3456M",
    email: "amit.gupta@email.com",
    mobile: "8877665544",
    client_type: "Individual",
    assessment_year: "2025-26",
    address: "78, Civil Lines, Jaipur - 302001",
    client_code: "AG003",
    created_at: "2025-03-10T14:00:00Z",
  },
  {
    id: "client-004",
    name: "Sunshine Trading Co",
    pan: "AAHFS7890N",
    email: "sunshine.trading@email.com",
    mobile: "7766554433",
    client_type: "Firm",
    assessment_year: "2025-26",
    address: "23, Gandhi Nagar, Mumbai - 400067",
    client_code: "STC004",
    created_at: "2025-04-05T11:15:00Z",
  },
  {
    id: "client-005",
    name: "Neha Verma",
    pan: "CLDPV2345P",
    email: "neha.verma@email.com",
    mobile: "9665544332",
    client_type: "Individual",
    assessment_year: "2025-26",
    address: "56, Hazratganj, Lucknow - 226001",
    client_code: "NV005",
    created_at: "2025-05-20T16:45:00Z",
  },
];

export function useClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchClients = async () => {
    if (!user) return;
    setTimeout(() => {
      setClients(DUMMY_CLIENTS);
      setLoading(false);
    }, 200);
  };

  useEffect(() => {
    fetchClients();
  }, [user]);

  const addClient = async (client: Omit<Client, "id" | "created_at">) => {
    if (!user) return null;

    const newClient: Client = {
      ...client,
      id: "client-" + Date.now(),
      created_at: new Date().toISOString(),
    };

    setClients([newClient, ...clients]);
    toast({ title: "Success", description: "Client added successfully" });
    return newClient;
  };

  const updateClient = async (id: string, updates: Partial<Client>) => {
    setClients(clients.map(c => c.id === id ? { ...c, ...updates } : c));
    toast({ title: "Success", description: "Client updated" });
    return true;
  };

  const deleteClient = async (id: string) => {
    setClients(clients.filter(c => c.id !== id));
    toast({ title: "Success", description: "Client deleted" });
    return true;
  };

  const bulkAddClients = async (clientsData: Omit<Client, "id" | "created_at">[]) => {
    if (!user) return { success: 0, failed: 0 };

    const newClients = clientsData.map(c => ({
      ...c,
      id: "client-" + Date.now() + Math.random().toString(36).slice(2),
      created_at: new Date().toISOString(),
    }));

    setClients([...newClients, ...clients]);
    return { success: clientsData.length, failed: 0 };
  };

  return { clients, loading, addClient, updateClient, deleteClient, bulkAddClients, refetch: fetchClients };
}
