/**
 * Save Button Component
 *
 * Validates and saves the chatbot flow
 * Shows success/error notifications
 *
 * REFACTORED: Now uses custom useFlowValidation hook
 * This demonstrates React best practices by extracting logic into reusable hooks
 */

import type { Node, Edge } from 'reactflow';
import { useFlowValidation } from '../hooks';
import '../styles/SaveButton.css';

interface SaveButtonProps {
  nodes: Node[];
  edges: Edge[];
  onSave?: () => void; // Optional callback for saving (e.g., to localStorage)
}

/**
 * SaveButton Component
 *
 * Features:
 * - Validates the flow when clicked
 * - Shows success or error notification
 * - Auto-hides notification after 3 seconds
 * - Saves to localStorage on successful validation
 * - Uses custom hook for cleaner code
 *
 * @param nodes - Current nodes in the flow
 * @param edges - Current edges in the flow
 * @param onSave - Optional callback to persist the flow
 */
const SaveButton = ({ nodes, edges, onSave }: SaveButtonProps) => {
  // Use custom hook for validation and notification management
  const { notification, validateAndSave } = useFlowValidation();

  /**
   * Handles save button click
   * Validates the flow and saves to localStorage if valid
   */
  const handleSave = () => {
    const isValid = validateAndSave(nodes, edges);

    // If valid, save to localStorage
    if (isValid && onSave) {
      onSave();
    }
  };

  return (
    <>
      {/* Save Button */}
      <button
        className="save-button"
        onClick={handleSave}
        aria-label="Save flow"
      >
        Save Changes
      </button>

      {/* Notification Toast */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          <span className="notification-icon">
            {notification.type === 'success' ? '✓' : '⚠'}
          </span>
          <span className="notification-message">{notification.message}</span>
        </div>
      )}
    </>
  );
};

export default SaveButton;
