import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Download,
  FileText,
  Calendar,
  User,
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Building,
  Shield,
  PieChart,
  Loader2,
  AlertCircle,
  Eye,
} from "lucide-react";
import { Button } from "../ui/button";
import { formatCurrency } from "../../utils/formatting";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { authenticatedApiRequest } from "../../lib/queryClient";
import { useToast } from "../../hooks/use-toast";

interface DocumentPreviewProps {
  documentId: string;
  isOpen: boolean;
  onClose: () => void;
  onDownload?: (documentId: string) => void;
}

interface DocumentMetadata {
  document: {
    id: string;
    fileName: string;
    originalFileName: string;
    documentType: string;
    uploadDate: string;
    processingStatus: string;
    confidenceScore?: number;
    fileSize: number;
  };
  typeSpecificData?: any;
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  documentId,
  isOpen,
  onClose,
  onDownload,
}) => {
  const [metadata, setMetadata] = useState<DocumentMetadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"preview" | "metadata">("preview");
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && documentId) {
      fetchDocumentMetadata();
      fetchPdfBlob();
    }

    // Cleanup blob URL when component unmounts or document changes
    return () => {
      if (pdfBlobUrl) {
        URL.revokeObjectURL(pdfBlobUrl);
        setPdfBlobUrl(null);
      }
    };
  }, [isOpen, documentId]);

  const fetchDocumentMetadata = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await authenticatedApiRequest(
        "GET",
        `/api/documents/${documentId}/metadata`
      );

      if (response.ok) {
        const result = await response.json();
        setMetadata(result.data);
      } else {
        const error = await response.json();
        throw new Error(error.message || "Failed to fetch document metadata");
      }
    } catch (error) {
      console.error("Failed to fetch document metadata:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch document metadata"
      );
      toast({
        title: "Error",
        description: "Failed to load document metadata",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPdfBlob = async () => {
    try {
      const response = await authenticatedApiRequest(
        "GET",
        `/api/documents/${documentId}/preview`
      );

      if (response.ok) {
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        setPdfBlobUrl(blobUrl);
      } else {
        throw new Error("Failed to fetch PDF preview");
      }
    } catch (error) {
      console.error("Failed to fetch PDF blob:", error);
      setError("Failed to load PDF preview");
    }
  };

  const handleDownload = () => {
    if (pdfBlobUrl && metadata) {
      // Create a temporary link element to trigger download
      const link = document.createElement("a");
      link.href = pdfBlobUrl;
      link.download = metadata.document.originalFileName || "document.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "Download Started",
        description: "Your document download has started.",
        variant: "default",
      });
    } else if (onDownload) {
      onDownload(documentId);
    } else {
      // Fallback: direct download
      window.open(`/api/documents/${documentId}/download`, "_blank");
    }
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDocumentTypeIcon = (type: string) => {
    switch (type) {
      case "bank_statement":
        return <CreditCard className="h-5 w-5 text-blue-400" />;
      case "insurance_policy":
        return <Shield className="h-5 w-5 text-green-400" />;
      case "investment_portfolio":
        return <PieChart className="h-5 w-5 text-purple-400" />;
      case "loan_document":
        return <Building className="h-5 w-5 text-orange-400" />;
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

  const renderBankStatementData = (data: any) => {
    if (!data) return null;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <DollarSign className="h-4 w-4 text-green-400" />
                <span className="text-sm text-zinc-400">Opening Balance</span>
              </div>
              <p className="text-lg font-semibold text-white">
                ${data.openingBalance?.toLocaleString() || "N/A"}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <DollarSign className="h-4 w-4 text-blue-400" />
                <span className="text-sm text-zinc-400">Closing Balance</span>
              </div>
              <p className="text-lg font-semibold text-white">
                ${data.closingBalance?.toLocaleString() || "N/A"}
              </p>
            </CardContent>
          </Card>
        </div>

        {data.transactions && data.transactions.length > 0 && (
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Recent Transactions ({data.transactions.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {data.transactions
                  .slice(0, 10)
                  .map((transaction: any, index: number) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-2 bg-zinc-800/50 rounded"
                    >
                      <div>
                        <p className="text-sm text-white">
                          {transaction.description}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {transaction.transactionDate
                            ? formatDate(transaction.transactionDate)
                            : "N/A"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-sm font-medium ${
                            transaction.type === "credit"
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {transaction.type === "credit" ? "+" : "-"}
                          {formatCurrency(transaction.amount || 0)}
                        </p>
                        <p className="text-xs text-zinc-400">
                          Balance: {formatCurrency(transaction.balance || 0)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderInsuranceData = (data: any) => {
    if (!data) return null;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="h-4 w-4 text-green-400" />
                <span className="text-sm text-zinc-400">Coverage Amount</span>
              </div>
              <p className="text-lg font-semibold text-white">
                ${data.coverageAmount?.toLocaleString() || "N/A"}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <DollarSign className="h-4 w-4 text-blue-400" />
                <span className="text-sm text-zinc-400">Premium Amount</span>
              </div>
              <p className="text-lg font-semibold text-white">
                ${data.premiumAmount?.toLocaleString() || "N/A"}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-zinc-400">Policy Number:</span>
                <span className="text-white">{data.policyNumber || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Insurance Company:</span>
                <span className="text-white">
                  {data.insuranceCompany || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Policy Type:</span>
                <span className="text-white">{data.policyType || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Premium Frequency:</span>
                <span className="text-white">
                  {data.premiumFrequency || "N/A"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderInvestmentData = (data: any) => {
    if (!data) return null;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <DollarSign className="h-4 w-4 text-green-400" />
                <span className="text-sm text-zinc-400">Total Value</span>
              </div>
              <p className="text-lg font-semibold text-white">
                ${data.totalValue?.toLocaleString() || "N/A"}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                {data.totalGainLoss && data.totalGainLoss >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-400" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-400" />
                )}
                <span className="text-sm text-zinc-400">Gain/Loss</span>
              </div>
              <p
                className={`text-lg font-semibold ${
                  data.totalGainLoss && data.totalGainLoss >= 0
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                ${data.totalGainLoss?.toLocaleString() || "N/A"}
              </p>
            </CardContent>
          </Card>
        </div>

        {data.holdings && data.holdings.length > 0 && (
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <PieChart className="h-5 w-5" />
                <span>Holdings ({data.holdings.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {data.holdings
                  .slice(0, 10)
                  .map((holding: any, index: number) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-2 bg-zinc-800/50 rounded"
                    >
                      <div>
                        <p className="text-sm text-white">
                          {holding.symbol} - {holding.name}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {holding.shares} shares
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-white">
                          ${holding.marketValue?.toLocaleString() || "N/A"}
                        </p>
                        <p
                          className={`text-xs ${
                            holding.gainLoss && holding.gainLoss >= 0
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {holding.gainLoss && holding.gainLoss >= 0 ? "+" : ""}
                          ${holding.gainLoss?.toLocaleString() || "N/A"}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderLoanData = (data: any) => {
    if (!data) return null;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <DollarSign className="h-4 w-4 text-red-400" />
                <span className="text-sm text-zinc-400">Loan Amount</span>
              </div>
              <p className="text-lg font-semibold text-white">
                ${data.loanAmount?.toLocaleString() || "N/A"}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <DollarSign className="h-4 w-4 text-blue-400" />
                <span className="text-sm text-zinc-400">Monthly Payment</span>
              </div>
              <p className="text-lg font-semibold text-white">
                ${data.monthlyPayment?.toLocaleString() || "N/A"}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-zinc-400">Loan Number:</span>
                <span className="text-white">{data.loanNumber || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Lender:</span>
                <span className="text-white">{data.lenderName || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Loan Type:</span>
                <span className="text-white">{data.loanType || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Interest Rate:</span>
                <span className="text-white">
                  {data.interestRate
                    ? `${(data.interestRate * 100).toFixed(2)}%`
                    : "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Remaining Balance:</span>
                <span className="text-white">
                  ${data.remainingBalance?.toLocaleString() || "N/A"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderTypeSpecificData = () => {
    if (!metadata?.typeSpecificData) return null;

    switch (metadata.document.documentType) {
      case "bank_statement":
        return renderBankStatementData(metadata.typeSpecificData);
      case "insurance_policy":
        return renderInsuranceData(metadata.typeSpecificData);
      case "investment_portfolio":
        return renderInvestmentData(metadata.typeSpecificData);
      case "loan_document":
        return renderLoanData(metadata.typeSpecificData);
      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-zinc-900 border h-full border-zinc-800 rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-zinc-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  {metadata &&
                    getDocumentTypeIcon(metadata.document.documentType)}
                  <div>
                    <h2 className="text-xl font-semibold text-white">
                      {metadata?.document.originalFileName ||
                        "Document Preview"}
                    </h2>
                    <p className="text-sm text-zinc-400">
                      {metadata &&
                        getDocumentTypeLabel(metadata.document.documentType)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    onClick={handleDownload}
                    variant="outline"
                    size="sm"
                    className="border-none bg-inherit text-zinc-300 hover:text-white hover:bg-zinc-800"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>

                  <Button
                    onClick={onClose}
                    variant="ghost"
                    size="sm"
                    className="text-zinc-400 hover:text-white hover:bg-zinc-800"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex space-x-1 bg-zinc-800/50 rounded-lg p-1">
                <button
                  onClick={() => setActiveTab("preview")}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === "preview"
                      ? "bg-zinc-700 text-white"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-700/50"
                  }`}
                >
                  <Eye className="h-4 w-4 mr-2 inline" />
                  PDF Preview
                </button>
                <button
                  onClick={() => setActiveTab("metadata")}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === "metadata"
                      ? "bg-zinc-700 text-white"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-700/50"
                  }`}
                >
                  <FileText className="h-4 w-4 mr-2 inline" />
                  Extracted Data
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              {activeTab === "preview" ? (
                <div className="h-full">
                  {pdfBlobUrl ? (
                    <iframe
                      src={pdfBlobUrl}
                      className="w-full h-full border-0"
                      title="PDF Preview"
                      onError={() => {
                        setError(
                          "Failed to load PDF preview. The file may be corrupted or not accessible."
                        );
                      }}
                    />
                  ) : documentId ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin text-zinc-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-zinc-300 mb-2">
                          Loading PDF Preview
                        </h3>
                        <p className="text-zinc-500">
                          Please wait while we load the document...
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <FileText className="h-16 w-16 text-zinc-600 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-zinc-300 mb-2">
                          No Document Selected
                        </h3>
                        <p className="text-zinc-500">
                          Select a document to preview its content.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 overflow-y-auto h-full">
                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
                      <span className="ml-2 text-zinc-400">
                        Loading document metadata...
                      </span>
                    </div>
                  ) : error ? (
                    <div className="flex items-center justify-center py-12">
                      <AlertCircle className="h-8 w-8 text-red-400" />
                      <span className="ml-2 text-red-400">{error}</span>
                    </div>
                  ) : metadata ? (
                    <div className="space-y-6">
                      {/* Document Info */}
                      <Card className="bg-zinc-900/50 border-zinc-800">
                        <CardHeader>
                          <CardTitle className="text-white flex items-center space-x-2">
                            <FileText className="h-5 w-5" />
                            <span>Document Information</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-zinc-400">
                                  File Size:
                                </span>
                                <span className="text-white">
                                  {formatFileSize(metadata.document.fileSize)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-zinc-400">
                                  Upload Date:
                                </span>
                                <span className="text-white">
                                  {formatDate(metadata.document.uploadDate)}
                                </span>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Status:</span>
                                <Badge
                                  variant="secondary"
                                  className="bg-green-900/20 text-green-400 border-green-800"
                                >
                                  {metadata.document.processingStatus}
                                </Badge>
                              </div>
                              {metadata.document.confidenceScore && (
                                <div className="flex justify-between">
                                  <span className="text-zinc-400">
                                    Confidence:
                                  </span>
                                  <span className="text-white">
                                    {(
                                      metadata.document.confidenceScore * 100
                                    ).toFixed(1)}
                                    %
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Type-specific Data */}
                      {renderTypeSpecificData()}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DocumentPreview;
