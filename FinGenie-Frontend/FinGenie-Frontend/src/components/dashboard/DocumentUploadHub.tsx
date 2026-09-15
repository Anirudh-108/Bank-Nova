import React, { useState, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  Shield,
  TrendingUp,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Loader2,
  Eye,
  X,
  File,
  BookText,
  ShieldCheck,
  LockKeyhole,
  FolderLock,
  Download,
} from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import {
  Tooltip,
  TooltipTrigger,
  FuturisticTooltipContent,
  TooltipProvider,
} from "../ui/futuristic-tooltip";
import { useToast } from "../../hooks/use-toast";
import { authenticatedApiRequest } from "../../lib/queryClient";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.15,
      ease: "easeOut",
    },
  },
};

// Document categories configuration
const documentCategories = [
  {
    id: "bank-statements",
    title: "Bank Statements",
    description:
      "Upload your monthly bank statements for comprehensive transaction analysis",
    icon: <BookText className="h-6 w-6" />,
    // color: "from-blue-600 to-cyan-500",
    glowColor: "#3b82f6",
    acceptedTypes: ".pdf",
    maxSize: 10, // MB
  },
  {
    id: "insurance",
    title: "Insurance Information",
    description: "Policy documents, premium schedules, and coverage details",
    icon: <ShieldCheck className="h-6 w-6" />,
    // color: "from-green-700 to-emerald-500",
    glowColor: "#10b981",
    acceptedTypes: ".pdf",
    maxSize: 15, // MB
  },
  {
    id: "portfolio",
    title: "Stock Portfolio Reports",
    description:
      "Investment statements, brokerage reports, and portfolio summaries",
    icon: <TrendingUp className="h-6 w-6" />,
    // color: "from-purple-600 to-violet-500",
    glowColor: "#8b5cf6",
    acceptedTypes: ".pdf",
    maxSize: 20, // MB
  },
  {
    id: "loan-documents",
    title: "Loan Documents",
    description: "Mortgage statements, loan agreements, and payment schedules",
    icon: <CreditCard className="h-6 w-6" />,
    // color: "from-orange-600 to-red-500",
    glowColor: "#f97316",
    acceptedTypes: ".pdf",
    maxSize: 12, // MB
  },
];

// Upload status types
type UploadStatus = "idle" | "uploading" | "success" | "error" | "processing";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  category: string;
  status: UploadStatus;
  progress: number;
  preview?: string;
  uploadedAt: Date;
  error?: string;
}

interface DocumentUploadHubProps {
  onUploadComplete?: (files: UploadedFile[]) => void;
  onFilePreview?: (file: UploadedFile) => void;
  className?: string;
}

export default function DocumentUploadHub({
  onUploadComplete,
  onFilePreview,
  className = "",
}: DocumentUploadHubProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragOverCategory, setDragOverCategory] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { toast } = useToast();
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  // Handle file upload
  const handleFileUpload = useCallback(
    async (file: File, category: string) => {
      const categoryConfig = documentCategories.find(
        (cat) => cat.id === category
      );
      if (!categoryConfig) return;

      // Validate file type
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        toast({
          title: "Invalid file type",
          description: "Please upload a PDF file.",
          variant: "destructive",
        });
        return;
      }

      // Validate file size
      const maxSizeBytes = categoryConfig.maxSize * 1024 * 1024;
      if (file.size > maxSizeBytes) {
        toast({
          title: "File too large",
          description: `File size must be less than ${categoryConfig.maxSize}MB.`,
          variant: "destructive",
        });
        return;
      }

      const fileId = `${category}-${Date.now()}`;
      const newFile: UploadedFile = {
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.type,
        category,
        status: "uploading",
        progress: 0,
        uploadedAt: new Date(),
        preview: URL.createObjectURL(file), // Create preview URL
      };

      setUploadedFiles((prev) => [...prev, newFile]);

      try {
        console.log("Starting file upload:", file.name, "Category:", category); // Debug log

        // Map category to document type
        const documentTypeMap: { [key: string]: string } = {
          "bank-statements": "bank_statement",
          insurance: "insurance",
          portfolio: "investment_portfolio",
          "loan-documents": "loan_document",
        };

        const documentType = documentTypeMap[category];
        if (!documentType) {
          throw new Error(`Unknown document category: ${category}`);
        }

        // Simulate upload progress
        const progressInterval = setInterval(() => {
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.id === fileId
                ? { ...f, progress: Math.min(f.progress + 10, 90) }
                : f
            )
          );
        }, 200);

        // Prepare form data
        const formData = new FormData();
        formData.append("document", file);
        formData.append("documentType", documentType);
        formData.append("sessionId", `session-${Date.now()}`);

        console.log("Making API request to:", "/api/documents/upload"); // Debug log
        console.log("FormData contents:", {
          document: file.name,
          documentType: documentType,
          sessionId: `session-${Date.now()}`,
        }); // Debug log

        // Make API call
        const response = await authenticatedApiRequest(
          "POST",
          "/api/documents/upload",
          formData,
          true
        );
        const result = await response.json();

        console.log("Upload response received:", result); // Debug log

        clearInterval(progressInterval);

        // Update to processing status
        setUploadedFiles((prev) =>
          prev.map((f) =>
            f.id === fileId ? { ...f, status: "processing", progress: 95 } : f
          )
        );

        // Wait a moment for processing simulation
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Success
        const updatedFile = {
          ...newFile,
          status: "success" as UploadStatus,
          progress: 100,
        };

        setUploadedFiles((prev) =>
          prev.map((f) => (f.id === fileId ? updatedFile : f))
        );

        toast({
          title: "Upload successful!",
          description: `${file.name} has been processed and analyzed.`,
        });

        onUploadComplete?.([updatedFile]);
      } catch (error) {
        console.error("Upload error:", error); // Debug log

        setUploadedFiles((prev) =>
          prev.map((f) =>
            f.id === fileId
              ? {
                  ...f,
                  status: "error",
                  error:
                    error instanceof Error ? error.message : "Upload failed",
                }
              : f
          )
        );

        toast({
          title: "Upload failed",
          description:
            error instanceof Error
              ? error.message
              : "There was an error processing your file.",
          variant: "destructive",
        });
      }
    },
    [toast, onUploadComplete]
  );

  // Handle file input change
  const handleFileInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>, category: string) => {
      const file = event.target.files?.[0];
      if (file) {
        handleFileUpload(file, category);
      }
      // Reset input
      if (event.target) {
        event.target.value = "";
      }
    },
    [handleFileUpload]
  );

  // Handle drag and drop
  const handleDragOver = useCallback((e: React.DragEvent, category: string) => {
    e.preventDefault();
    setDragOverCategory(category);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOverCategory(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, category: string) => {
      e.preventDefault();
      setDragOverCategory(null);
      const file = e.dataTransfer.files[0];
      if (file) {
        handleFileUpload(file, category);
      }
    },
    [handleFileUpload]
  );

  // Handle file preview
  // const handleFilePreview = useCallback(
  //   (file: UploadedFile) => {
  //     if (file.preview) {
  //       setPreviewFile(file);
  //       setPreviewUrl(file.preview);
  //       onFilePreview?.(file);
  //     } else {
  //       toast({
  //         title: "Preview not available",
  //         description: "File preview is not available for this document.",
  //         variant: "destructive",
  //       });
  //     }
  //   },
  //   [onFilePreview, toast]
  // );

  // Close preview modal
  const closePreview = useCallback(() => {
    setPreviewFile(null);
    setPreviewUrl(null);
  }, []);

  // Remove uploaded file
  // const removeFile = useCallback((fileId: string) => {
  //   setUploadedFiles((prev) => {
  //     const fileToRemove = prev.find((f) => f.id === fileId);
  //     if (fileToRemove?.preview) {
  //       URL.revokeObjectURL(fileToRemove.preview);
  //     }
  //     return prev.filter((f) => f.id !== fileId);
  //   });
  // }, []);

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Memoized upload states for each category
  const categoryUploadStates = useMemo(() => {
    return documentCategories.map((category) => {
      const categoryFiles = uploadedFiles.filter(
        (file) => file.category === category.id
      );
      const isUploading = categoryFiles.some(
        (file) => file.status === "uploading" || file.status === "processing"
      );
      const currentFile = categoryFiles.find(
        (file) => file.status === "uploading" || file.status === "processing"
      );

      return {
        categoryId: category.id,
        isUploading,
        currentFile,
        categoryFiles,
      };
    });
  }, [uploadedFiles]);

  // Get status icon
  const getStatusIcon = (status: UploadStatus) => {
    switch (status) {
      case "uploading":
      case "processing":
        return <Loader2 className="h-4 w-4 animate-spin text-blue-400" />;
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-400" />;
      case "error":
        return <AlertCircle className="h-4 w-4 text-red-400" />;
      default:
        return <File className="h-4 w-4 text-zinc-400" />;
    }
  };

  return (
    <TooltipProvider>
      <motion.div
        className={`space-y-6 ${className}`}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header Section */}
        {/* <motion.div variants={itemVariants} className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3">
            <div className="p-3 rounded-full bg-gradient-to-r from-[#FF5A48] to-orange-500">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-outfit font-bold text-white">
              Document Intelligence Hub
            </h2>
            <Sparkles className="h-6 w-6 text-[#FF5A48] animate-pulse" />
          </div>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            Upload your financial documents securely and let our AI analyze them for
            comprehensive insights and personalized recommendations.
          </p>
        </motion.div> */}

        {/* Upload Categories Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {documentCategories.map((category) => {
            const uploadState = categoryUploadStates.find(
              (state) => state.categoryId === category.id
            );
            const isUploading = uploadState?.isUploading || false;
            const currentFile = uploadState?.currentFile;

            return (
              <motion.div
                key={category.id}
                variants={itemVariants}
                className={`relative group transition-all duration-300 ${
                  dragOverCategory === category.id
                    ? "scale-105 shadow-2xl"
                    : "hover:scale-102"
                } ${isUploading ? "pointer-events-none opacity-75" : ""}`}
                onDragOver={(e) => {
                  if (!isUploading) {
                    handleDragOver(e, category.id);
                  }
                }}
                onDragLeave={handleDragLeave}
                onDrop={(e) => {
                  if (!isUploading) {
                    handleDrop(e, category.id);
                  }
                }}
              >
                <Card
                  className={`h-full bg-zinc-950/80 border-zinc-700/50 backdrop-blur-sm ${
                    dragOverCategory === category.id
                      ? "border-[#FF5A48]/60 shadow-[0_0_30px_rgba(255,90,72,0.3)]"
                      : "hover:border-zinc-600/60 hover:shadow-lg hover:shadow-zinc-900/20"
                  } transition-all duration-300`}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`p-3 rounded-lg bg-[#FF5A48]/20 text-[#FF5A48]/90 shadow-lg`}
                      >
                        {category.icon}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl text-white font-outfit font-normal">
                          {category.title}
                        </CardTitle>
                        <p className="text-sm text-zinc-400 mt-1">
                          {category.description}
                        </p>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Upload Area */}
                    <div
                      className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 bg-gradient-to-br from-zinc-900/30 to-zinc-800/20 ${
                        dragOverCategory === category.id
                          ? "border-[#FF5A48]/60 bg-gradient-to-br from-[#FF5A48]/10 to-[#FF5A48]/5 shadow-lg shadow-[#FF5A48]/20"
                          : "border-zinc-600/50 hover:border-zinc-500/70 hover:bg-gradient-to-br hover:from-zinc-800/40 hover:to-zinc-700/30"
                      } ${isUploading ? "opacity-75 pointer-events-none" : ""}`}
                    >
                      {isUploading && currentFile ? (
                        <>
                          {/* Loading State */}
                          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 bg-[#FF5A48]/20 text-[#FF5A48]">
                            <Loader2 className="h-8 w-8 animate-spin" />
                          </div>
                          <h3 className="text-lg font-normal text-white mb-2">
                            Uploading {currentFile.name}
                          </h3>
                          <p className="text-sm text-zinc-300 mb-4">
                            {currentFile.status === "uploading"
                              ? "Uploading your file securely..."
                              : "Processing your document..."}
                          </p>

                          {/* Progress Bar */}
                          <div className="w-full max-w-xs mx-auto mb-4">
                            <div className="flex justify-between text-xs text-zinc-400 mb-2">
                              <span>Progress</span>
                              <span>{currentFile.progress}%</span>
                            </div>
                            <div className="w-full bg-zinc-700 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-[#FF5A48] to-orange-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${currentFile.progress}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="flex items-center justify-center space-x-2 text-xs text-zinc-400">
                            <Shield className="h-3 w-3" />
                            <span>Encrypted upload in progress</span>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Normal Upload State */}
                          <div
                            className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 transition-all duration-300 ${
                              dragOverCategory === category.id
                                ? "bg-[#FF5A48]/20 text-[#FF5A48]"
                                : "bg-[#FF5A48]/10 text-[#FF5A48] hover:bg-[#FF5A48]/20"
                            }`}
                          >
                            <Upload className="h-8 w-8" />
                          </div>
                          <h3 className="text-lg font-normal text-white mb-2">
                            Upload {category.title}
                          </h3>
                          <p className="text-sm text-zinc-300 mb-4">
                            Drag & drop your PDF file or click to browse
                            securely
                          </p>
                          <div className="flex items-center justify-center space-x-2 text-xs text-zinc-400 mb-6">
                            <Shield className="h-3 w-3" />
                            <span>
                              Encrypted upload • Max {category.maxSize}MB
                            </span>
                          </div>
                          <Button
                            onClick={() =>
                              fileInputRefs.current[category.id]?.click()
                            }
                            className={`transition-all duration-300 ${
                              dragOverCategory === category.id
                                ? "bg-[#FF5A48] hover:bg-[#FF5A48]/90 text-white border-[#FF5A48] shadow-lg shadow-[#FF5A48]/25"
                                : "bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600 hover:border-[#FF5A48]/50 hover:shadow-md hover:shadow-[#FF5A48]/10"
                            }`}
                            size="sm"
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            Choose File
                          </Button>
                        </>
                      )}
                      <input
                        ref={(el) => (fileInputRefs.current[category.id] = el)}
                        type="file"
                        accept={category.acceptedTypes}
                        onChange={(e) => handleFileInputChange(e, category.id)}
                        className="hidden"
                      />
                    </div>

                    {/* Category Stats */}
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span>Max size: {category.maxSize}MB</span>
                      <Badge variant="outline" className="text-zinc-400">
                        {category.acceptedTypes}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Uploaded Files Section */}
        {/* <AnimatePresence>
          {uploadedFiles.length > 0 && (
            <motion.div
              variants={itemVariants}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <h3 className="mt-10 text-xl font-outfit text-white flex items-center space-x-2">
                <FileText className="h-5 w-5 text-[#FF5A48]" />
                <span>Uploaded Documents</span>
                <Badge
                  variant="outline"
                  className="text-white border border-zinc-200/50"
                >
                  {uploadedFiles.length}
                </Badge>
              </h3>

              <div className="space-y-3">
                {uploadedFiles.map((file) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-gradient-to-r from-zinc-900/70 to-zinc-800/50 rounded-lg p-5 border border-zinc-700/40 hover:border-zinc-600/60 transition-all duration-300"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1">
                        {getStatusIcon(file.status)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            {file.name}
                          </p>
                          <div className="flex items-center space-x-2 text-xs text-zinc-400">
                            <span>{formatFileSize(file.size)}</span>
                            <span>•</span>
                            <span>
                              {
                                documentCategories.find(
                                  (cat) => cat.id === file.category
                                )?.title
                              }
                            </span>
                            <span>•</span>
                            <span>{file.uploadedAt.toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        {(file.status === "uploading" ||
                          file.status === "processing") && (
                          <div className="w-20">
                            <Progress value={file.progress} className="h-2" />
                          </div>
                        )}

                        <div className="flex items-center space-x-1">
                          {file.status === "success" && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleFilePreview(file)}
                                  className="h-8 w-8 p-0 text-zinc-400 hover:text-white hover:bg-inherit"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <FuturisticTooltipContent
                                side="top"
                                glowColor={
                                  documentCategories.find(
                                    (cat) => cat.id === file.category
                                  )?.glowColor
                                }
                              >
                                Preview document
                              </FuturisticTooltipContent>
                            </Tooltip>
                          )}

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeFile(file.id)}
                                className="h-8 w-8 p-0 text-zinc-400 hover:text-red-500 hover:bg-inherit"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <FuturisticTooltipContent
                              side="top"
                              glowColor="#ef4444"
                            >
                              Remove file
                            </FuturisticTooltipContent>
                          </Tooltip>
                        </div>
                      </div>
                    </div>

                    {file.status === "error" && file.error && (
                      <div className="mt-2 p-2 bg-red-900/20 border border-red-800/50 rounded text-sm text-red-300">
                        {file.error}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence> */}
      </motion.div>
    </TooltipProvider>
  );
}
