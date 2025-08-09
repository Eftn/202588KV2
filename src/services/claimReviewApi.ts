import api from './api';

// Mock mode flag - set to true for testing without backend
const USE_MOCK_API = true;

// Mock delay to simulate network latency
const mockDelay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms));

export interface ClaimDecision {
  claimId: string;
  action: 'approve' | 'decline' | 'escalate';
  reviewerId?: string;
  reviewerNotes?: string;
  declineReason?: string;
  escalationReason?: string;
  timestamp?: string;
}

export interface FeedbackRequest {
  claimId: string;
  message: string;
  requestedBy?: string;
  requestedDocuments?: string[];
  timestamp?: string;
}

export interface BulkClaimAction {
  claimIds: string[];
  action: 'approve' | 'decline' | 'escalate';
  reviewerId?: string;
  reviewerNotes?: string;
  reason?: string;
}

export interface ClaimAuditEntry {
  claimId: string;
  action: string;
  userId: string;
  userName?: string;
  timestamp: string;
  details: any;
  ipAddress?: string;
  userAgent?: string;
}

class ClaimReviewApiService {
  private baseUrl = '/api/claims/review';

  /**
   * Approve a claim
   */
  async approveClaim(claimId: string, notes?: string): Promise<any> {
    try {
      const decision: ClaimDecision = {
        claimId,
        action: 'approve',
        reviewerNotes: notes,
        timestamp: new Date().toISOString()
      };

      if (USE_MOCK_API) {
        console.log('[ClaimReviewApi] Using mock API for approveClaim');
        await mockDelay();
        
        // Log audit trail (mock)
        await this.logAuditAction({
          claimId,
          action: 'CLAIM_APPROVED',
          userId: this.getCurrentUserId(),
          userName: this.getCurrentUserName(),
          timestamp: new Date().toISOString(),
          details: {
            notes,
            decision
          }
        });
        
        return {
          success: true,
          claimId,
          status: 'approved',
          message: 'Claim approved successfully (mock)',
          timestamp: new Date().toISOString()
        };
      }

      const response = await api.post(`${this.baseUrl}/approve`, decision);
      
      // Log audit trail
      await this.logAuditAction({
        claimId,
        action: 'CLAIM_APPROVED',
        userId: this.getCurrentUserId(),
        userName: this.getCurrentUserName(),
        timestamp: new Date().toISOString(),
        details: {
          notes,
          decision
        }
      });

      return response.data;
    } catch (error) {
      console.error('[ClaimReviewApi] Error approving claim:', error);
      throw error;
    }
  }

  /**
   * Decline a claim
   */
  async declineClaim(claimId: string, reason: string, notes?: string): Promise<any> {
    try {
      const decision: ClaimDecision = {
        claimId,
        action: 'decline',
        declineReason: reason,
        reviewerNotes: notes,
        timestamp: new Date().toISOString()
      };

      if (USE_MOCK_API) {
        console.log('[ClaimReviewApi] Using mock API for declineClaim');
        await mockDelay();
        
        // Log audit trail (mock)
        await this.logAuditAction({
          claimId,
          action: 'CLAIM_DECLINED',
          userId: this.getCurrentUserId(),
          userName: this.getCurrentUserName(),
          timestamp: new Date().toISOString(),
          details: {
            reason,
            notes,
            decision
          }
        });
        
        return {
          success: true,
          claimId,
          status: 'declined',
          reason,
          message: 'Claim declined successfully (mock)',
          timestamp: new Date().toISOString()
        };
      }

      const response = await api.post(`${this.baseUrl}/decline`, decision);
      
      // Log audit trail
      await this.logAuditAction({
        claimId,
        action: 'CLAIM_DECLINED',
        userId: this.getCurrentUserId(),
        userName: this.getCurrentUserName(),
        timestamp: new Date().toISOString(),
        details: {
          reason,
          notes,
          decision
        }
      });

      return response.data;
    } catch (error) {
      console.error('[ClaimReviewApi] Error declining claim:', error);
      throw error;
    }
  }

  /**
   * Escalate a claim to senior review
   */
  async escalateClaim(claimId: string, reason: string, notes?: string): Promise<any> {
    try {
      const decision: ClaimDecision = {
        claimId,
        action: 'escalate',
        escalationReason: reason,
        reviewerNotes: notes,
        timestamp: new Date().toISOString()
      };

      if (USE_MOCK_API) {
        console.log('[ClaimReviewApi] Using mock API for escalateClaim');
        await mockDelay();
        
        // Log audit trail (mock)
        await this.logAuditAction({
          claimId,
          action: 'CLAIM_ESCALATED',
          userId: this.getCurrentUserId(),
          userName: this.getCurrentUserName(),
          timestamp: new Date().toISOString(),
          details: {
            reason,
            notes,
            decision
          }
        });
        
        return {
          success: true,
          claimId,
          status: 'escalated',
          reason,
          message: 'Claim escalated successfully (mock)',
          timestamp: new Date().toISOString()
        };
      }

      const response = await api.post(`${this.baseUrl}/escalate`, decision);
      
      // Log audit trail
      await this.logAuditAction({
        claimId,
        action: 'CLAIM_ESCALATED',
        userId: this.getCurrentUserId(),
        userName: this.getCurrentUserName(),
        timestamp: new Date().toISOString(),
        details: {
          reason,
          notes,
          decision
        }
      });

      return response.data;
    } catch (error) {
      console.error('[ClaimReviewApi] Error escalating claim:', error);
      throw error;
    }
  }

  /**
   * Add feedback/request documentation for a claim
   */
  async addFeedback(claimId: string, message: string, requestedDocuments?: string[]): Promise<any> {
    try {
      const feedbackRequest: FeedbackRequest = {
        claimId,
        message,
        requestedDocuments,
        requestedBy: this.getCurrentUserId(),
        timestamp: new Date().toISOString()
      };

      if (USE_MOCK_API) {
        console.log('[ClaimReviewApi] Using mock API for addFeedback');
        await mockDelay();
        
        // Log audit trail (mock)
        await this.logAuditAction({
          claimId,
          action: 'FEEDBACK_REQUESTED',
          userId: this.getCurrentUserId(),
          userName: this.getCurrentUserName(),
          timestamp: new Date().toISOString(),
          details: {
            message,
            requestedDocuments,
            feedbackRequest
          }
        });
        
        return {
          success: true,
          claimId,
          feedbackId: `FB-${Date.now()}`,
          message: 'Feedback added successfully (mock)',
          timestamp: new Date().toISOString()
        };
      }

      const response = await api.post(`${this.baseUrl}/feedback`, feedbackRequest);
      
      // Log audit trail
      await this.logAuditAction({
        claimId,
        action: 'FEEDBACK_REQUESTED',
        userId: this.getCurrentUserId(),
        userName: this.getCurrentUserName(),
        timestamp: new Date().toISOString(),
        details: {
          message,
          requestedDocuments,
          feedbackRequest
        }
      });

      return response.data;
    } catch (error) {
      console.error('[ClaimReviewApi] Error adding feedback:', error);
      throw error;
    }
  }

  /**
   * Bulk approve claims
   */
  async bulkApproveClaims(claimIds: string[], notes?: string): Promise<any> {
    try {
      const bulkAction: BulkClaimAction = {
        claimIds,
        action: 'approve',
        reviewerNotes: notes,
        reviewerId: this.getCurrentUserId()
      };

      if (USE_MOCK_API) {
        console.log('[ClaimReviewApi] Using mock API for bulkApproveClaims');
        await mockDelay(1000); // Longer delay for bulk operations
        
        // Log audit trail for each claim (mock)
        await Promise.all(claimIds.map(claimId =>
          this.logAuditAction({
            claimId,
            action: 'BULK_CLAIM_APPROVED',
            userId: this.getCurrentUserId(),
            userName: this.getCurrentUserName(),
            timestamp: new Date().toISOString(),
            details: {
              bulkAction,
              totalClaims: claimIds.length,
              notes
            }
          })
        ));
        
        return {
          success: true,
          processedClaims: claimIds.length,
          claimIds,
          message: `${claimIds.length} claims approved successfully (mock)`,
          timestamp: new Date().toISOString()
        };
      }

      const response = await api.post(`${this.baseUrl}/bulk/approve`, bulkAction);
      
      // Log audit trail for each claim
      await Promise.all(claimIds.map(claimId =>
        this.logAuditAction({
          claimId,
          action: 'BULK_CLAIM_APPROVED',
          userId: this.getCurrentUserId(),
          userName: this.getCurrentUserName(),
          timestamp: new Date().toISOString(),
          details: {
            bulkAction,
            totalClaims: claimIds.length,
            notes
          }
        })
      ));

      return response.data;
    } catch (error) {
      console.error('[ClaimReviewApi] Error bulk approving claims:', error);
      throw error;
    }
  }

  /**
   * Bulk decline claims
   */
  async bulkDeclineClaims(claimIds: string[], reason: string, notes?: string): Promise<any> {
    try {
      const bulkAction: BulkClaimAction = {
        claimIds,
        action: 'decline',
        reason,
        reviewerNotes: notes,
        reviewerId: this.getCurrentUserId()
      };

      if (USE_MOCK_API) {
        console.log('[ClaimReviewApi] Using mock API for bulkDeclineClaims');
        await mockDelay(1000); // Longer delay for bulk operations
        
        // Log audit trail for each claim (mock)
        await Promise.all(claimIds.map(claimId =>
          this.logAuditAction({
            claimId,
            action: 'BULK_CLAIM_DECLINED',
            userId: this.getCurrentUserId(),
            userName: this.getCurrentUserName(),
            timestamp: new Date().toISOString(),
            details: {
              bulkAction,
              totalClaims: claimIds.length,
              reason,
              notes
            }
          })
        ));
        
        return {
          success: true,
          processedClaims: claimIds.length,
          claimIds,
          reason,
          message: `${claimIds.length} claims declined successfully (mock)`,
          timestamp: new Date().toISOString()
        };
      }

      const response = await api.post(`${this.baseUrl}/bulk/decline`, bulkAction);
      
      // Log audit trail for each claim
      await Promise.all(claimIds.map(claimId =>
        this.logAuditAction({
          claimId,
          action: 'BULK_CLAIM_DECLINED',
          userId: this.getCurrentUserId(),
          userName: this.getCurrentUserName(),
          timestamp: new Date().toISOString(),
          details: {
            bulkAction,
            totalClaims: claimIds.length,
            reason,
            notes
          }
        })
      ));

      return response.data;
    } catch (error) {
      console.error('[ClaimReviewApi] Error bulk declining claims:', error);
      throw error;
    }
  }

  /**
   * Bulk escalate claims
   */
  async bulkEscalateClaims(claimIds: string[], reason: string, notes?: string): Promise<any> {
    try {
      const bulkAction: BulkClaimAction = {
        claimIds,
        action: 'escalate',
        reason,
        reviewerNotes: notes,
        reviewerId: this.getCurrentUserId()
      };

      if (USE_MOCK_API) {
        console.log('[ClaimReviewApi] Using mock API for bulkEscalateClaims');
        await mockDelay(1000); // Longer delay for bulk operations
        
        // Log audit trail for each claim (mock)
        await Promise.all(claimIds.map(claimId =>
          this.logAuditAction({
            claimId,
            action: 'BULK_CLAIM_ESCALATED',
            userId: this.getCurrentUserId(),
            userName: this.getCurrentUserName(),
            timestamp: new Date().toISOString(),
            details: {
              bulkAction,
              totalClaims: claimIds.length,
              reason,
              notes
            }
          })
        ));
        
        return {
          success: true,
          processedClaims: claimIds.length,
          claimIds,
          reason,
          message: `${claimIds.length} claims escalated successfully (mock)`,
          timestamp: new Date().toISOString()
        };
      }

      const response = await api.post(`${this.baseUrl}/bulk/escalate`, bulkAction);
      
      // Log audit trail for each claim
      await Promise.all(claimIds.map(claimId =>
        this.logAuditAction({
          claimId,
          action: 'BULK_CLAIM_ESCALATED',
          userId: this.getCurrentUserId(),
          userName: this.getCurrentUserName(),
          timestamp: new Date().toISOString(),
          details: {
            bulkAction,
            totalClaims: claimIds.length,
            reason,
            notes
          }
        })
      ));

      return response.data;
    } catch (error) {
      console.error('[ClaimReviewApi] Error bulk escalating claims:', error);
      throw error;
    }
  }

  /**
   * Get audit trail for a claim
   */
  async getClaimAuditTrail(claimId: string): Promise<ClaimAuditEntry[]> {
    try {
      const response = await api.get(`${this.baseUrl}/audit/${claimId}`);
      return response.data;
    } catch (error) {
      console.error('[ClaimReviewApi] Error fetching audit trail:', error);
      throw error;
    }
  }

  /**
   * Log an audit action
   */
  private async logAuditAction(auditEntry: ClaimAuditEntry): Promise<void> {
    try {
      // Add browser information
      auditEntry.userAgent = navigator.userAgent;
      
      // Try to get IP address (this would typically come from the backend)
      auditEntry.ipAddress = 'client-ip';

      if (USE_MOCK_API) {
        console.log('[ClaimReviewApi] Mock audit log:', auditEntry);
        // Store in localStorage for testing
        const auditLogs = JSON.parse(localStorage.getItem('mockAuditLogs') || '[]');
        auditLogs.push(auditEntry);
        localStorage.setItem('mockAuditLogs', JSON.stringify(auditLogs));
        return;
      }

      await api.post('/api/audit/log', auditEntry);
    } catch (error) {
      console.error('[ClaimReviewApi] Error logging audit action:', error);
      // Don't throw here - audit logging failure shouldn't break the main operation
    }
  }

  /**
   * Get current user ID from auth context or session
   */
  private getCurrentUserId(): string {
    // This would typically come from your auth context
    // For now, returning a placeholder
    const user = localStorage.getItem('currentUser');
    if (user) {
      try {
        const userData = JSON.parse(user);
        return userData.id || 'unknown-user';
      } catch {
        return 'unknown-user';
      }
    }
    return 'unknown-user';
  }

  /**
   * Get current user name from auth context or session
   */
  private getCurrentUserName(): string {
    // This would typically come from your auth context
    // For now, returning a placeholder
    const user = localStorage.getItem('currentUser');
    if (user) {
      try {
        const userData = JSON.parse(user);
        return userData.name || userData.email || 'Unknown User';
      } catch {
        return 'Unknown User';
      }
    }
    return 'Unknown User';
  }

  /**
   * Get mock audit logs (for testing)
   */
  getMockAuditLogs(): ClaimAuditEntry[] {
    if (!USE_MOCK_API) {
      console.warn('[ClaimReviewApi] getMockAuditLogs only works in mock mode');
      return [];
    }
    
    const logs = localStorage.getItem('mockAuditLogs');
    return logs ? JSON.parse(logs) : [];
  }

  /**
   * Clear mock audit logs (for testing)
   */
  clearMockAuditLogs(): void {
    if (USE_MOCK_API) {
      localStorage.removeItem('mockAuditLogs');
      console.log('[ClaimReviewApi] Mock audit logs cleared');
    }
  }
}

// Export singleton instance
export const claimReviewApi = new ClaimReviewApiService();