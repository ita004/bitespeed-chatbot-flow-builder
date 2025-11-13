/**
 * Validation utilities for the Flow Builder
 */

import type { Node, Edge } from 'reactflow';
import type { ValidationResult } from '../types';

/**
 * Validates the chatbot flow before saving
 *
 * Rule: If there are more than one nodes, and more than one node has empty target handles,
 * the flow is invalid
 *
 * Logic explanation:
 * - Empty target handle = A node that has NO incoming edges (no connections coming into it)
 * - In a valid flow, typically only ONE node should have no incoming connections (the start node)
 * - If multiple nodes have no incoming connections, it means the flow is disconnected
 *
 * @param nodes - Array of all nodes in the flow
 * @param edges - Array of all edges (connections) in the flow
 * @returns ValidationResult with isValid flag and message
 */
export const validateFlow = (nodes: Node[], edges: Edge[]): ValidationResult => {
  // If there's only one node or no nodes, it's always valid
  if (nodes.length <= 1) {
    return {
      isValid: true,
      message: 'Flow is valid!'
    };
  }

  // Find nodes that have no incoming connections (empty target handles)
  // These are nodes where no edge has them as a target
  const nodesWithEmptyTargets = nodes.filter(node => {
    // Check if this node is a target in any edge
    const hasIncomingEdge = edges.some(edge => edge.target === node.id);
    return !hasIncomingEdge; // If no incoming edge, target is empty
  });

  // If more than one node has empty target, the flow is invalid
  if (nodesWithEmptyTargets.length > 1) {
    return {
      isValid: false,
      message: `Cannot save Flow: ${nodesWithEmptyTargets.length} nodes have empty target handles. Please connect all nodes properly.`
    };
  }

  // Flow is valid!
  return {
    isValid: true,
    message: 'Flow saved successfully!'
  };
};

/**
 * Generates a unique ID for nodes
 * Uses timestamp + random number to ensure uniqueness
 */
export const generateNodeId = (): string => {
  return `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};
