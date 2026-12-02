import React, { useEffect, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { Download, OpenInNew } from '@mui/icons-material';
import api from '../services/api';

interface AttachmentViewerProps {
  documentId: string;
  fileName?: string;
  alt?: string;
}

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];

const isImageAttachment = (contentType: string, fileName?: string): boolean => {
  if (contentType.startsWith('image/')) return true;
  const lowerName = (fileName || '').toLowerCase();
  return IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
};

const isPdfAttachment = (contentType: string, fileName?: string): boolean => {
  if (contentType === 'application/pdf') return true;
  return (fileName || '').toLowerCase().endsWith('.pdf');
};

/**
 * Fetches and renders a document attachment via authenticated Axios API calls
 * so protected `/documents/:id/view` endpoints load with the Azure AD bearer token.
 */
const AttachmentViewer: React.FC<AttachmentViewerProps> = ({
  documentId,
  fileName,
  alt = 'Announcement attachment',
}) => {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [contentType, setContentType] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    let createdUrl: string | null = null;

    const loadAttachment = async () => {
      try {
        setLoading(true);
        setError(false);
        const response = await api.get(`/documents/${documentId}/view`, {
          responseType: 'blob',
        });
        if (cancelled) return;

        const headerType = (response.headers['content-type'] as string) || '';
        const blob = new Blob([response.data], {
          type: headerType || 'application/octet-stream',
        });
        createdUrl = window.URL.createObjectURL(blob);
        setContentType(headerType.toLowerCase());
        setObjectUrl(createdUrl);
      } catch (err) {
        console.error('Failed to load attachment:', err);
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadAttachment();

    return () => {
      cancelled = true;
      if (createdUrl) {
        window.URL.revokeObjectURL(createdUrl);
      }
    };
  }, [documentId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error || !objectUrl) {
    return (
      <Typography variant="body2" color="error" sx={{ py: 2, textAlign: 'center' }}>
        Unable to load attachment.
      </Typography>
    );
  }

  if (isImageAttachment(contentType, fileName)) {
    return (
      <Box sx={{ textAlign: 'center' }}>
        <img
          src={objectUrl}
          alt={alt}
          style={{ maxWidth: '100%', maxHeight: '420px', borderRadius: '8px', objectFit: 'contain' }}
        />
      </Box>
    );
  }

  if (isPdfAttachment(contentType, fileName)) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'center' }}>
        <iframe
          src={objectUrl}
          title={fileName || alt}
          style={{ width: '100%', height: '420px', border: '1px solid #e0e0e0', borderRadius: '8px' }}
        />
        <Button
          size="small"
          variant="outlined"
          startIcon={<OpenInNew />}
          onClick={() => window.open(objectUrl, '_blank')}
        >
          Open in New Tab
        </Button>
      </Box>
    );
  }

  const handleDownload = () => {
    if (!objectUrl) return;
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName || 'attachment';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <Box sx={{ textAlign: 'center', py: 1 }}>
      <Button
        variant="outlined"
        startIcon={<Download />}
        onClick={handleDownload}
      >
        Download {fileName || 'Attachment'}
      </Button>
    </Box>
  );
};

export default AttachmentViewer;
