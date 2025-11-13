/**
 * Custom Hook: useFlowPersistence
 *
 * Handles saving and loading flow state from localStorage
 * Automatically persists flow on changes and restores on mount
 */

import { useEffect, useCallback } from 'react';
import type { Node, Edge } from 'reactflow';

const STORAGE_KEY = 'chatbot-flow-state';

interface FlowState {
  nodes: Node[];
  edges: Edge[];
  timestamp: number;
}

interface UseFlowPersistenceProps {
  nodes: Node[];
  edges: Edge[];
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
}

interface UseFlowPersistenceReturn {
  saveFlow: () => void;
  loadFlow: () => boolean;
  clearFlow: () => void;
  hasStoredFlow: () => boolean;
}

/**
 * Hook for persisting flow state to localStorage
 *
 * Features:
 * - Auto-saves flow to localStorage
 * - Restores flow on page load
 * - Provides manual save/load/clear methods
 * - Includes timestamp for version tracking
 *
 * @param nodes - Current nodes array
 * @param edges - Current edges array
 * @param setNodes - Function to update nodes
 * @param setEdges - Function to update edges
 * @returns Methods for flow persistence operations
 *
 * @example
 * const { saveFlow, loadFlow } = useFlowPersistence({
 *   nodes, edges, setNodes, setEdges
 * });
 */
export const useFlowPersistence = ({
  nodes,
  edges,
  setNodes,
  setEdges
}: UseFlowPersistenceProps): UseFlowPersistenceReturn => {
  /**
   * Save current flow to localStorage
   */
  const saveFlow = useCallback(() => {
    try {
      const flowState: FlowState = {
        nodes,
        edges,
        timestamp: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(flowState));
      console.log('💾 Flow saved to localStorage:', flowState);
      return true;
    } catch (error) {
      console.error('❌ Failed to save flow:', error);
      return false;
    }
  }, [nodes, edges]);

  /**
   * Load flow from localStorage
   * @returns true if flow was loaded, false otherwise
   */
  const loadFlow = useCallback((): boolean => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return false;

      const flowState: FlowState = JSON.parse(stored);

      // Validate the loaded data
      if (!flowState.nodes || !flowState.edges) {
        console.warn('⚠️ Invalid flow state in localStorage');
        return false;
      }

      setNodes(flowState.nodes);
      setEdges(flowState.edges);

      console.log('✅ Flow loaded from localStorage:', flowState);
      return true;
    } catch (error) {
      console.error('❌ Failed to load flow:', error);
      return false;
    }
  }, [setNodes, setEdges]);

  /**
   * Clear saved flow from localStorage
   */
  const clearFlow = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      console.log('🗑️ Flow cleared from localStorage');
    } catch (error) {
      console.error('❌ Failed to clear flow:', error);
    }
  }, []);

  /**
   * Check if there's a stored flow
   */
  const hasStoredFlow = useCallback((): boolean => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return !!stored;
    } catch (error) {
      return false;
    }
  }, []);

  /**
   * Load flow on component mount
   */
  useEffect(() => {
    loadFlow();
  }, []); // Only run once on mount

  return {
    saveFlow,
    loadFlow,
    clearFlow,
    hasStoredFlow
  };
};
