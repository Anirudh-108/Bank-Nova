/**
 * Documents API Service
 * Handles all document-related API calls
 */

import axiosInstance from '../axiosInstance';
import { API_ENDPOINTS } from '../endpoints';

export interface Document {
  id: string;
  userId: number;
  documentType: string;
  fileName: string;
  originalFileName: string;
  fileSize: number;
  uploadDate: string;
  processingStatus: string;
  sessionId?: string;
  typeSpecificData?: any;
}

export interface DocumentsResponse {
  documents: Document[];
  total: number;
  hasMore: boolean;
}

export interface DocumentUploadOptions {
  documentType?: string;
  sessionId?: string;
}

/**
 * Get user's uploaded documents with optional filtering
 */
export const getUserDocuments = async (options?: {
  documentType?: string;
  sessionId?: string;
  limit?: number;
  offset?: number;
}): Promise<DocumentsResponse> => {
  const response = await axiosInstance.get<DocumentsResponse>(
    API_ENDPOINTS.DOCUMENTS.LIST,
    { params: options }
  );
  return response.data;
};

/**
 * Upload a document
 */
export const uploadDocument = async (
  file: File,
  options?: DocumentUploadOptions
): Promise<Document> => {
  const formData = new FormData();
  formData.append('file', file);
  
  if (options?.documentType) {
    formData.append('documentType', options.documentType);
  }
  if (options?.sessionId) {
    formData.append('sessionId', options.sessionId);
  }

  const response = await axiosInstance.post<Document>(
    API_ENDPOINTS.DOCUMENTS.UPLOAD,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

/**
 * Get document details by ID
 */
export const getDocumentDetails = async (documentId: string): Promise<Document> => {
  const response = await axiosInstance.get<Document>(
    API_ENDPOINTS.DOCUMENTS.DETAILS(documentId)
  );
  return response.data;
};

/**
 * Delete a document
 */
export const deleteDocument = async (documentId: string): Promise<void> => {
  await axiosInstance.delete(API_ENDPOINTS.DOCUMENTS.DELETE(documentId));
};

/**
 * Get document insights (AI analysis)
 */
export const getDocumentInsights = async (documentId: string): Promise<any> => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DOCUMENTS.INSIGHTS(documentId)
  );
  return response.data;
};

/**
 * Get document metadata
 */
export const getDocumentMetadata = async (documentId: string): Promise<any> => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DOCUMENTS.METADATA(documentId)
  );
  return response.data;
};

/**
 * Preview document
 */
export const previewDocument = async (documentId: string): Promise<Blob> => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DOCUMENTS.PREVIEW(documentId),
    { responseType: 'blob' }
  );
  return response.data;
};

/**
 * Download document
 */
export const downloadDocument = async (documentId: string): Promise<Blob> => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DOCUMENTS.DOWNLOAD(documentId),
    { responseType: 'blob' }
  );
  return response.data;
};

