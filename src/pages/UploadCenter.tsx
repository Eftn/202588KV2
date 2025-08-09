import React, { useState, useCallback } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiUpload,
  FiFile,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiRefreshCw,
  FiDownload,
  FiTrash2,
  FiEye,
  FiFilter,
  FiSearch,
  FiFileText,
  FiImage,
  FiArchive
} from 'react-icons/fi';
import { PageTransition } from '../components/PageTransition';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useToastContext } from '../contexts/ToastContext';
import { ExportButton } from '../components/ExportButton';
import { prepareTimeSeriesExportData, getExportFilename } from '../utils/chartExportUtils';

const Container = styled.div`
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 1rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const StatCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.25rem;
`;

const StatLabel = styled.div`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const UploadSection = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 2rem;
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 2rem;
`;

const DropZone = styled.div<{ $isDragging: boolean }>`
  border: 2px dashed ${props => props.$isDragging ? props.theme.colors.primary : props.theme.colors.border};
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
  background: ${props => props.$isDragging ? props.theme.colors.primary + '10' : props.theme.colors.background};
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    border-color: ${props => props.theme.colors.primary};
    background: ${props => props.theme.colors.primary}10;
  }
`;

const UploadIcon = styled(FiUpload)`
  font-size: 3rem;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 1rem;
`;

const UploadText = styled.p`
  font-size: 1.125rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
`;

const UploadSubtext = styled.p`
  font-size: 0.875rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const FileInput = styled.input`
  display: none;
`;

const FilesSection = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`;

const FilterBar = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const SearchInput = styled.input`
  padding: 0.5rem 1rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 6px;
  background: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  font-size: 0.875rem;
  width: 200px;
  
  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const FilterButton = styled.button`
  padding: 0.5rem 1rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 6px;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.border};
  }
`;

const FilesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FileItem = styled(motion.div)`
  display: flex;
  align-items: center;
  padding: 1rem;
  background: ${props => props.theme.colors.background};
  border-radius: 8px;
  border: 1px solid ${props => props.theme.colors.border};
  transition: all 0.2s;
  
  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const FileIcon = styled.div<{ $type: string }>`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: ${props => {
    switch (props.$type) {
      case 'pdf': return '#EF4444';
      case 'doc': return '#3B82F6';
      case 'xls': return '#10B981';
      case 'img': return '#F59E0B';
      default: return props.theme.colors.primary;
    }
  }}20;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => {
    switch (props.$type) {
      case 'pdf': return '#EF4444';
      case 'doc': return '#3B82F6';
      case 'xls': return '#10B981';
      case 'img': return '#F59E0B';
      default: return props.theme.colors.primary;
    }
  }};
  margin-right: 1rem;
`;

const FileInfo = styled.div`
  flex: 1;
`;

const FileName = styled.div`
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.25rem;
`;

const FileDetails = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  gap: 1rem;
`;

const FileStatus = styled.div<{ $status: string }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  background: ${props => {
    switch (props.$status) {
      case 'completed': return props.theme.colors.success + '20';
      case 'processing': return props.theme.colors.warning + '20';
      case 'failed': return props.theme.colors.error + '20';
      default: return props.theme.colors.border;
    }
  }};
  color: ${props => {
    switch (props.$status) {
      case 'completed': return props.theme.colors.success;
      case 'processing': return props.theme.colors.warning;
      case 'failed': return props.theme.colors.error;
      default: return props.theme.colors.text;
    }
  }};
`;

const FileActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  padding: 0.5rem;
  border: none;
  background: none;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.theme.colors.border};
    color: ${props => props.theme.colors.text};
  }
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 4px;
  background: ${props => props.theme.colors.border};
  border-radius: 2px;
  margin-top: 0.5rem;
  overflow: hidden;
`;

const ProgressFill = styled(motion.div)<{ $progress: number }>`
  height: 100%;
  background: ${props => props.theme.colors.primary};
  border-radius: 2px;
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-top: 2rem;
`;

const ChartCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid ${props => props.theme.colors.border};
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const ChartTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

// Mock data
const generateMockFiles = () => {
  const fileTypes = ['pdf', 'doc', 'xls', 'img'];
  const statuses = ['completed', 'processing', 'failed', 'pending'];
  
  return Array.from({ length: 10 }, (_, i) => ({
    id: `file-${i}`,
    name: `Document_${i + 1}.${fileTypes[i % 4]}`,
    type: fileTypes[i % 4],
    size: `${Math.floor(Math.random() * 10 + 1)}.${Math.floor(Math.random() * 9)}MB`,
    uploadedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: statuses[i % 4],
    progress: statuses[i % 4] === 'processing' ? Math.floor(Math.random() * 80 + 20) : 100,
    uploadedBy: ['John Smith', 'Sarah Johnson', 'Mike Davis'][i % 3]
  }));
};

const uploadTrends = Array.from({ length: 7 }, (_, i) => ({
  day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
  uploads: Math.floor(Math.random() * 50 + 20),
  processed: Math.floor(Math.random() * 40 + 15)
}));

const fileTypeDistribution = [
  { type: 'PDF', count: 145, percentage: 35 },
  { type: 'DOC', count: 98, percentage: 24 },
  { type: 'XLS', count: 87, percentage: 21 },
  { type: 'IMG', count: 82, percentage: 20 }
];

const UploadCenter: React.FC = () => {
  const [files, setFiles] = useState(generateMockFiles());
  const [isDragging, setIsDragging] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const toast = useToastContext();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    
    if (droppedFiles.length > 0) {
      toast.info(`Uploading ${droppedFiles.length} file(s)...`, 'Processing your documents');
      
      // Simulate file upload
      setTimeout(() => {
        const newFiles = droppedFiles.map((file, index) => ({
          id: `file-${Date.now()}-${index}`,
          name: file.name,
          type: file.name.split('.').pop() || 'unknown',
          size: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
          uploadedAt: new Date().toISOString(),
          status: 'processing' as const,
          progress: 0,
          uploadedBy: 'Current User'
        }));
        
        setFiles(prev => [...newFiles, ...prev]);
        toast.success('Upload Started', `${droppedFiles.length} file(s) are being processed`);
      }, 500);
    }
  }, [toast]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      const filesArray = Array.from(selectedFiles);
      toast.info(`Uploading ${filesArray.length} file(s)...`, 'Processing your documents');
      
      // Simulate file upload
      setTimeout(() => {
        const newFiles = filesArray.map((file, index) => ({
          id: `file-${Date.now()}-${index}`,
          name: file.name,
          type: file.name.split('.').pop() || 'unknown',
          size: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
          uploadedAt: new Date().toISOString(),
          status: 'processing' as const,
          progress: 0,
          uploadedBy: 'Current User'
        }));
        
        setFiles(prev => [...newFiles, ...prev]);
        toast.success('Upload Started', `${filesArray.length} file(s) are being processed`);
      }, 500);
    }
  }, [toast]);

  const handleFileAction = (action: 'view' | 'download' | 'delete', file: typeof files[0]) => {
    switch (action) {
      case 'view':
        toast.info('Opening Preview', `Loading preview for ${file.name}`);
        // In a real app, this would open a preview modal
        setTimeout(() => {
          toast.success('Preview Ready', `${file.name} is ready for viewing`);
        }, 1000);
        break;
      
      case 'download':
        toast.info('Downloading', `Preparing ${file.name} for download`);
        // In a real app, this would trigger a download
        setTimeout(() => {
          toast.success('Download Complete', `${file.name} has been downloaded`);
        }, 1500);
        break;
      
      case 'delete':
        toast.warning('Deleting File', `Removing ${file.name} from the system`);
        setTimeout(() => {
          setFiles(prev => prev.filter(f => f.id !== file.id));
          toast.success('File Deleted', `${file.name} has been removed`);
        }, 500);
        break;
    }
  };

  const handleFilter = () => {
    toast.info('Filter Options', 'Opening advanced filter settings');
    setShowFilterModal(true);
    // In a real app, this would open a filter modal
    setTimeout(() => {
      setShowFilterModal(false);
      toast.success('Filters Applied', 'Your filter preferences have been saved');
    }, 2000);
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FiFileText />;
      case 'doc': return <FiFile />;
      case 'xls': return <FiArchive />;
      case 'img': return <FiImage />;
      default: return <FiFile />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <FiCheckCircle size={14} />;
      case 'processing': return <FiRefreshCw size={14} />;
      case 'failed': return <FiXCircle size={14} />;
      default: return <FiClock size={14} />;
    }
  };

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    totalUploads: files.length,
    completed: files.filter(f => f.status === 'completed').length,
    processing: files.filter(f => f.status === 'processing').length,
    failed: files.filter(f => f.status === 'failed').length
  };

  return (
    <PageTransition>
      <Container>
        <Header>
          <Title>Upload Center</Title>
          <Subtitle>Upload and manage documents for claims processing</Subtitle>
        </Header>

        <StatsGrid>
          <StatCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <StatValue>{stats.totalUploads}</StatValue>
            <StatLabel>Total Files</StatLabel>
          </StatCard>
          <StatCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <StatValue>{stats.completed}</StatValue>
            <StatLabel>Processed</StatLabel>
          </StatCard>
          <StatCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <StatValue>{stats.processing}</StatValue>
            <StatLabel>Processing</StatLabel>
          </StatCard>
          <StatCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <StatValue>{stats.failed}</StatValue>
            <StatLabel>Failed</StatLabel>
          </StatCard>
        </StatsGrid>

        <UploadSection>
          <DropZone
            $isDragging={isDragging}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <UploadIcon />
            <UploadText>Drop files here or click to upload</UploadText>
            <UploadSubtext>Support for PDF, DOC, XLS, and image files up to 50MB</UploadSubtext>
            <FileInput
              id="file-input"
              type="file"
              multiple
              onChange={handleFileSelect}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
            />
          </DropZone>
        </UploadSection>

        <FilesSection>
          <SectionHeader>
            <SectionTitle>Recent Uploads</SectionTitle>
            <FilterBar>
              <SearchInput
                type="text"
                placeholder="Search files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <FilterButton
                onClick={handleFilter}
                data-testid="filter-files-button"
              >
                <FiFilter /> Filter
              </FilterButton>
            </FilterBar>
          </SectionHeader>

          <FilesList>
            <AnimatePresence>
              {filteredFiles.map((file, index) => (
                <FileItem
                  key={file.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <FileIcon $type={file.type}>
                    {getFileIcon(file.type)}
                  </FileIcon>
                  <FileInfo>
                    <FileName>{file.name}</FileName>
                    <FileDetails>
                      <span>{file.size}</span>
                      <span>•</span>
                      <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>{file.uploadedBy}</span>
                    </FileDetails>
                    {file.status === 'processing' && (
                      <ProgressBar>
                        <ProgressFill
                          $progress={file.progress}
                          initial={{ width: 0 }}
                          animate={{ width: `${file.progress}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </ProgressBar>
                    )}
                  </FileInfo>
                  <FileStatus $status={file.status}>
                    {getStatusIcon(file.status)}
                    {file.status.charAt(0).toUpperCase() + file.status.slice(1)}
                  </FileStatus>
                  <FileActions>
                    <ActionButton
                      title="View"
                      onClick={() => handleFileAction('view', file)}
                      data-testid={`view-file-${file.id}`}
                    >
                      <FiEye />
                    </ActionButton>
                    <ActionButton
                      title="Download"
                      onClick={() => handleFileAction('download', file)}
                      data-testid={`download-file-${file.id}`}
                    >
                      <FiDownload />
                    </ActionButton>
                    <ActionButton
                      title="Delete"
                      onClick={() => handleFileAction('delete', file)}
                      data-testid={`delete-file-${file.id}`}
                    >
                      <FiTrash2 />
                    </ActionButton>
                  </FileActions>
                </FileItem>
              ))}
            </AnimatePresence>
          </FilesList>
        </FilesSection>

        <ChartsGrid>
          <ChartCard>
            <ChartHeader>
              <ChartTitle>Upload Trends</ChartTitle>
              <ExportButton
                data={prepareTimeSeriesExportData(
                  'Upload Trends',
                  uploadTrends.map(d => ({
                    date: d.day,
                    uploads: d.uploads,
                    processed: d.processed
                  }))
                )}
                filename={getExportFilename('upload_trends')}
                formats={['csv', 'excel']}
                size="small"
              />
            </ChartHeader>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={uploadTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="day" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="uploads" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6' }}
                  name="Uploads"
                />
                <Line 
                  type="monotone" 
                  dataKey="processed" 
                  stroke="#10B981" 
                  strokeWidth={2}
                  dot={{ fill: '#10B981' }}
                  name="Processed"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard>
            <ChartHeader>
              <ChartTitle>File Type Distribution</ChartTitle>
              <ExportButton
                data={{
                  title: 'File Type Distribution',
                  headers: ['File Type', 'Count', 'Percentage'],
                  rows: fileTypeDistribution.map(d => [
                    d.type,
                    d.count,
                    `${d.percentage}%`
                  ])
                }}
                filename={getExportFilename('file_type_distribution')}
                formats={['csv', 'excel']}
                size="small"
              />
            </ChartHeader>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={fileTypeDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="type" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </ChartsGrid>
      </Container>
    </PageTransition>
  );
};

export default UploadCenter;