/**
 * Custom Hook: useFlowValidation
 *
 * Encapsulates flow validation logic and notification state management
 * This demonstrates React best practices by extracting complex logic into a reusable hook
 */

import { useState, useCallback, useEffect } from 'react';
import type { Node, Edge } from 'reactflow';
import { validateFlow } from '../utils/validation';

interface NotificationState {
  type: 'success' | 'error';
  message: string;
}

interface UseFlowValidationReturn {
  notification: NotificationState | null;
  validateAndSave: (nodes: Node[], edges: Edge[]) => boolean;
  clearNotification: () => void;
}

/**
 * Hook for managing flow validation and notifications
 *
 * Features:
 * - Validates flow on demand
 * - Manages notification state
 * - Auto-dismisses notifications after 3 seconds
 * - Returns validation status for external use
 *
 * @returns Object containing notification state and validation function
 *
 * @example
 * const { notification, validateAndSave } = useFlowValidation();
 *
 * const handleSave = () => {
 *   const isValid = validateAndSave(nodes, edges);
 *   if (isValid) {
 *     // Save to backend
 *   }
 * };
 */
export const useFlowValidation = (): UseFlowValidationReturn => {
  const [notification, setNotification] = useState<NotificationState | null>(null);

  /**
   * Validates the flow and sets appropriate notification
   * Returns boolean for external use (e.g., API calls)
   */
  const validateAndSave = useCallback((nodes: Node[], edges: Edge[]): boolean => {
    const result = validateFlow(nodes, edges);

    setNotification({
      type: result.isValid ? 'success' : 'error',
      message: result.message
    });

    // Log for debugging (can be replaced with analytics in production)
    if (result.isValid) {
      console.log('✅ Flow validated successfully:', { nodes, edges });
    } else {
      console.warn('❌ Flow validation failed:', result.message);
    }

    return result.isValid;
  }, []);

  /**
   * Manually clear notification
   * Useful for user-triggered dismissal
   */
  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

  /**
   * Auto-dismiss notification after 3 seconds
   */
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);

      // Cleanup timer if notification changes or component unmounts
      return () => clearTimeout(timer);
    }
  }, [notification]);

  return {
    notification,
    validateAndSave,
    clearNotification
  };
};
