import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Trash2,
  Eye,
  Download,
  Calendar,
  FileType,
  AlertCircle,
  CheckCircle,
  Clock,
  MoreVertical,
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";
import { useToast } from "../../hooks/use-toast";
import { authenticatedApiRequest } from "../../lib/queryClient";
import DocumentPreview from "./DocumentPreview";

interface Document {
  id: string;
  type: string;
  fileName: string;
  uploadDate: string;
  status: string;
  fileSize?: number;
  originalFileName?: string;
}

interface DocumentListProps {
  documents: Document[];
  onDocumentDeleted?: (documentId: string) => void;
  onDocumentPreview?: (document: Document) => void;
}

const DocumentList: React.FC<DocumentListProps> = ({
  documents,
  onDocumentDeleted,
  onDocumentPreview,
}) => {
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [previewDocumentId, setPreviewDocumentId] = useState<string | null>(
    null
  );
  const { toast } = useToast();
  

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case "bank_statement":
        return <FileText className="h-5 w-5 text-blue-400" />;
      case "insurance_policy":
        return <FileText className="h-5 w-5 text-green-400" />;
      case "investment_portfolio":
        return <FileText className="h-5 w-5 text-purple-400" />;
      case "loan_document":
        return <FileText className="h-5 w-5 text-orange-400" />;
      default:
        return <FileText className="h-5 w-5 text-gray-400" />;
    }
  };

  const getDocumentTypeLabel = (type: string) => {
    switch (type) {
      case "bank_statement":
        return "Bank Statement";
      case "insurance_policy":
        return "Insurance Policy";
      case "investment_portfolio":
        return "Investment Portfolio";
      case "loan_document":
        return "Loan Document";
      default:
        return "Document";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-400" />;
      case "processing":
        return <Clock className="h-4 w-4 text-yellow-400" />;
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-400" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge
            variant="secondary"
            className="bg-green-900/20 text-green-400 border-green-800"
          >
            Completed
          </Badge>
        );
      case "processing":
        return (
          <Badge
            variant="secondary"
            className="bg-yellow-900/20 text-yellow-400 border-yellow-800"
          >
            Processing
          </Badge>
        );
      case "failed":
        return (
          <Badge
            variant="secondary"
            className="bg-red-900/20 text-red-400 border-red-800"
          >
            Failed
          </Badge>
        );
      default:
        return (
          <Badge
            variant="secondary"
            className="bg-gray-900/20 text-gray-400 border-gray-800"
          >
            Pending
          </Badge>
        );
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Unknown size";
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (deletingIds.has(documentId)) return;

    setDeletingIds((prev) => new Set(prev).add(documentId));

    try {
      const response = await authenticatedApiRequest(
        "DELETE",
        `/api/documents/${documentId}`
      );

      if (response.ok) {
        toast({
          title: "Document Deleted",
          description: "The document has been successfully deleted.",
          variant: "default",
        });

        onDocumentDeleted?.(documentId);
      } else {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete document");
      }
    } catch (error) {
      console.error("Failed to delete document:", error);
      toast({
        title: "Delete Failed",
        description:
          error instanceof Error
            ? error.message
            : "Failed to delete document. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeletingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(documentId);
        return newSet;
      });
    }
  };

  const handlePreviewDocument = (document: Document) => {
    setPreviewDocumentId(document.id);
    onDocumentPreview?.(document);
  };

  const handleDownloadDocument = async (
    documentId: string,
    fileName: string
  ) => {
    try {
      // Fetch the PDF as blob with authentication
      const response = await authenticatedApiRequest(
        "GET",
        `/api/documents/${documentId}/preview`
      );

      if (response.ok) {
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);

        // Create a temporary link to trigger download
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = fileName; // Use the original filename
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Clean up the blob URL
        URL.revokeObjectURL(blobUrl);

        toast({
          title: "Download Started",
          description: "Your document download has started.",
          variant: "default",
        });
      } else {
        throw new Error("Failed to fetch document for download");
      }
    } catch (error) {
      console.error("Download failed:", error);
      toast({
        title: "Download Failed",
        description: "Failed to download document. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (documents.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <FileText className="h-16 w-16 text-zinc-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-zinc-300 mb-2">
          No Documents Yet
        </h3>
        <p className="text-zinc-500">
          Upload your first document to get started with AI-powered financial
          analysis.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      {documents.map((document, index) => (
        <motion.div
          key={document.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 hover:bg-zinc-900/70 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1 min-w-0">
              {getDocumentIcon(document.type)}

              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="text-sm font-medium text-white truncate">
                    {document.originalFileName || document.fileName}
                  </h3>
                  {getStatusIcon(document.status)}
                </div>

                <div className="flex items-center space-x-3 text-xs text-zinc-400">
                  <span className="flex items-center space-x-1">
                    <FileType className="h-3 w-3" />
                    <span>{getDocumentTypeLabel(document.type)}</span>
                  </span>

                  <span className="flex items-center space-x-1">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(document.uploadDate)}</span>
                  </span>

                  {document.fileSize && (
                    <span>{formatFileSize(document.fileSize)}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {getStatusBadge(document.status)}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-zinc-400 hover:text-white hover:bg-zinc-800"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="w-48 bg-zinc-900 border-zinc-700"
                >
                  <DropdownMenuItem
                    onClick={() => handlePreviewDocument(document)}
                    className="text-zinc-300 hover:!text-white hover:!bg-zinc-800 cursor-pointer"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Preview
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() =>
                      handleDownloadDocument(
                        document.id,
                        document.originalFileName || document.fileName
                      )
                    }
                    className="text-zinc-300 hover:!text-white hover:!bg-zinc-800 cursor-pointer"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-zinc-700" />

                  <DropdownMenuItem
                    onClick={() => handleDeleteDocument(document.id)}
                    disabled={deletingIds.has(document.id)}
                    className="text-red-500 hover:!text-white hover:!bg-red-500/90 cursor-pointer"
                  >
                    {deletingIds.has(document.id) ? (
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4 mr-2" />
                    )}
                    {deletingIds.has(document.id) ? "Deleting..." : "Delete"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </motion.div>
      ))}

      {/* Document Preview Modal */}
      <DocumentPreview
        documentId={previewDocumentId || ""}
        isOpen={!!previewDocumentId}
        onClose={() => setPreviewDocumentId(null)}
        onDownload={handleDownloadDocument}
      />
    </motion.div>
  );
};

export default DocumentList;
