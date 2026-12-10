import { useState } from 'react';

import type {
    InventoryAdjustment,
    ApprovalData,
    RejectionData
} from '../types/InventoryAdjustment';

interface CorrectionRequestProps {
    request: InventoryAdjustment;
    onApprove: (
        id: number,
        data: ApprovalData
    ) => Promise<void>;
    onReject: (
        id: number,
        data: RejectionData
    ) => Promise<void>;
    disabled: boolean;
}

function CorrectionRequest({
    request,
    onApprove,
    onReject,
    disabled
}: CorrectionRequestProps) {
    const [approvedQuantity, setApprovedQuantity] =
        useState(String(request.reported_quantity));

    const [reviewNotes, setReviewNotes] = useState('');
    const [error, setError] = useState('');
    const [processing, setProcessing] = useState(false);

    const inventoryChanged =
        request.current_quantity !== request.previous_quantity;

    const handleApprove = async () => {
        if (processing || disabled || inventoryChanged) {
            return;
        }

        setError('');

        const quantity = Number(approvedQuantity);

        if (
            approvedQuantity.trim() === '' ||
            !Number.isSafeInteger(quantity) ||
            quantity < 0 ||
            quantity > 2147483647
        ) {
            setError('Please enter a valid inventory quantity.');
            return;
        }

        const confirmed = window.confirm(
            `Confirm that you have physically verified ${quantity} items.`
        );

        if (!confirmed) {
            return;
        }

        setProcessing(true);

        try {
            await onApprove(request.adjustment_id, {
                approved_quantity: quantity,
                review_notes: reviewNotes
            });

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to approve request'
            );

        } finally {
            setProcessing(false);
        }
    };

    const handleReject = async () => {
        if (processing || disabled) {
            return;
        }

        setError('');

        if (reviewNotes.trim() === '') {
            setError('Please provide a reason for rejecting the request.');
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to reject this correction request?'
        );

        if (!confirmed) {
            return;
        }

        setProcessing(true);

        try {
            await onReject(request.adjustment_id, {
                review_notes: reviewNotes
            });

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to reject request'
            );

        } finally {
            setProcessing(false);
        }
    };

    return (
        <article className="correction-card">

            <div className="correction-header">
                <div>
                    <h3>{request.product_name}</h3>

                    <p>
                        {request.sku} | {request.colour} |
                        {' '}{request.size}
                    </p>
                </div>

                <span className="correction-status status-pending">
                    Pending
                </span>
            </div>

            <div className="correction-quantities">

                <div>
                    <span>Original Quantity</span>
                    <strong>{request.previous_quantity}</strong>
                </div>

                <div>
                    <span>Current Quantity</span>
                    <strong>{request.current_quantity}</strong>
                </div>

                <div>
                    <span>Reported Quantity</span>
                    <strong>{request.reported_quantity}</strong>
                </div>

            </div>

            <div className="correction-details">
                <p>
                    <strong>Requested by: </strong>
                    {request.requested_by_name}
                </p>

                <p>
                    <strong>Submitted: </strong>
                    {new Date(request.created_at).toLocaleString()}
                </p>

                <p>
                    <strong>Reason:</strong>
                </p>

                <p className="correction-reason">
                    {request.reason}
                </p>
            </div>

            {inventoryChanged && (
                <div className="correction-warning" role="alert">
                    Inventory has changed since this request was
                    submitted. Reject this request and submit a
                    new correction after verifying inventory.
                </div>
            )}

            <div className="correction-form">

                <label
                    htmlFor={`quantity-${request.adjustment_id}`}
                >
                    Verified Physical Quantity
                </label>

                <input
                    id={`quantity-${request.adjustment_id}`}
                    type="number"
                    min="0"
                    max="2147483647"
                    step="1"
                    value={approvedQuantity}
                    onChange={e =>
                        setApprovedQuantity(e.target.value)
                    }
                    disabled={
                        processing ||
                        disabled ||
                        inventoryChanged
                    }
                />

                <label
                    htmlFor={`notes-${request.adjustment_id}`}
                >
                    Manager Review Notes
                </label>

                <textarea
                    id={`notes-${request.adjustment_id}`}
                    value={reviewNotes}
                    onChange={e => setReviewNotes(e.target.value)}
                    placeholder="Enter your review notes..."
                    maxLength={1000}
                    rows={3}
                    disabled={processing || disabled}
                />

                {error && (
                    <div className="inventory-error" role="alert">
                        {error}
                    </div>
                )}

                <div className="correction-actions">

                    <button
                        className="approve-button"
                        onClick={handleApprove}
                        disabled={
                            processing ||
                            disabled ||
                            inventoryChanged
                        }
                    >
                        Approve Request
                    </button>

                    <button
                        className="reject-button"
                        onClick={handleReject}
                        disabled={processing || disabled}
                    >
                        Reject Request
                    </button>

                </div>

            </div>

        </article>
    );
}

export default CorrectionRequest;