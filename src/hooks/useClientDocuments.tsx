import { useState, useEffect } from "react";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

export interface ClientDocument {
  id: string;
  client_id: string;
  document_type: string;
  file_name: string;
  file_url: string;
  created_at: string;
}

const DUMMY_DOCUMENTS: ClientDocument[] = [
  {
    id: "doc-001",
    client_id: "client-001",
    document_type: "ITR",
    file_name: "ITR_2024-25_Rajesh_Sharma.pdf",
    file_url: "demo/client-001/itr.pdf",
    created_at: "2025-01-20T10:00:00Z",
  },
  {
    id: "doc-002",
    client_id: "client-001",
    document_type: "Form 16",
    file_name: "Form16_Rajesh_Sharma.pdf",
    file_url: "demo/client-001/form16.pdf",
    created_at: "2025-01-18T09:00:00Z",
  },
  {
    id: "doc-003",
    client_id: "client-002",
    document_type: "Audit Report",
    file_name: "Audit_Report_Priya_Enterprises.pdf",
    file_url: "demo/client-002/audit.pdf",
    created_at: "2025-02-10T14:00:00Z",
  },
  {
    id: "doc-004",
    client_id: "client-003",
    document_type: "GST Return",
    file_name: "GSTR3B_Amit_Gupta_Jan2025.pdf",
    file_url: "demo/client-003/gstr.pdf",
    created_at: "2025-03-15T11:00:00Z",
  },
];

export function useClientDocuments(clientId?: string) {
  const [documents, setDocuments] = useState<ClientDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchDocuments = async () => {
    if (!user || !clientId) return;
    setLoading(true);

    setTimeout(() => {
      const filtered = DUMMY_DOCUMENTS.filter(d => d.client_id === clientId);
      setDocuments(filtered);
      setLoading(false);
    }, 200);
  };

  useEffect(() => {
    if (clientId) fetchDocuments();
  }, [clientId, user]);

  const uploadDocument = async (file: File, documentType: string) => {
    if (!user || !clientId) return null;
    setUploading(true);

    const newDoc: ClientDocument = {
      id: "doc-" + Date.now(),
      client_id: clientId,
      document_type: documentType,
      file_name: file.name,
      file_url: `demo/${clientId}/${file.name}`,
      created_at: new Date().toISOString(),
    };

    setTimeout(() => {
      setDocuments(prev => [newDoc, ...prev]);
      toast({ title: "Success", description: `${file.name} uploaded successfully (demo mode)` });
      setUploading(false);
    }, 500);

    return newDoc;
  };

  const deleteDocument = async (doc: ClientDocument) => {
    setDocuments(documents.filter(d => d.id !== doc.id));
    toast({ title: "Deleted", description: "Document removed successfully" });
    return true;
  };

  const getSignedUrl = async (_filePath: string) => {
    toast({ title: "Demo Mode", description: "File download not available in demo mode" });
    return null;
  };

  const downloadDocument = async (_doc: ClientDocument) => {
    toast({ title: "Demo Mode", description: "File download not available in demo mode" });
  };

  const viewDocument = async (_doc: ClientDocument) => {
    toast({ title: "Demo Mode", description: "File preview not available in demo mode" });
  };

  const bulkUploadForClient = async (
    targetClientId: string,
    files: { file: File; documentType: string; metadata?: string }[]
  ) => {
    if (!user) return { success: 0, failed: 0 };

    const newDocs = files.map(({ file, documentType, metadata }) => ({
      id: "doc-" + Date.now() + Math.random().toString(36).slice(2),
      client_id: targetClientId,
      document_type: documentType,
      file_name: metadata ? `${file.name} (${metadata})` : file.name,
      file_url: `demo/${targetClientId}/${file.name}`,
      created_at: new Date().toISOString(),
    }));

    setDocuments(prev => [...newDocs, ...prev]);
    return { success: files.length, failed: 0 };
  };

  return {
    documents,
    loading,
    uploading,
    uploadDocument,
    deleteDocument,
    downloadDocument,
    viewDocument,
    getSignedUrl,
    refetch: fetchDocuments,
    bulkUploadForClient,
  };
}
