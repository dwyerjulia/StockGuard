import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Product } from '../types/Product';

import {
    createCorrectionRequest
} from '../services/api';

import '../styles/stockCorrection.css';

interface StockCorrectionFormProps {
    product: Product;
    onClose: () => void;
    onSuccess: (message: string) => void;
}

function StockCorrectionForm({
    product,
    onClose,
    onSuccess
}: StockCorrectionFormProps) {
    const [reportedQuantity, setReportedQuantity] =
        useState('');

    const [reason, setReason] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const submissionInProgress = useRef(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (submissionInProgress.current) {
            return;
        }

        setError('');

        const quantity = Number(reportedQuantity);

        if (
            reportedQuantity.trim() === '' ||
            !Number.isSafeInteger(quantity) ||
            quantity < 0 ||
            quantity > 2147483647
        ) {
            setError(
                'Please enter a valid non-negative whole number.'
            );

            return;
        }

        if (quantity === product.stock_quantity) {
            setError(
                'The reported quantity matches the current inventory.'
            );

            return;
        }

        if (reason.trim() === '') {
            setError(
                'Please provide a reason for the correction.'
            );

            return;
        }

        submissionInProgress.current = true;
        setSubmitting(true);

        try {
            const response = await createCorrectionRequest({
                variant_id: product.variant_id,
                reported_quantity: quantity,
                reason: reason.trim()
            });

            onSuccess(response.message);

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to submit correction request'
            );

        } finally {
            submissionInProgress.current = false;
            setSubmitting(false);
        }
    };

    return (
        <div className="stock-correction-overlay">

            <section
                className="stock-correction-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="stock-correction-title"
            >

                <div className="stock-correction-header">

                    <h2 id="stock-correction-title">
                        Request Stock Correction
                    </h2>

                    <button
                        type="button"
                        className="stock-correction-close"
                        onClick={onClose}
                        disabled={submitting}
                        aria-label="Close correction form"
                    >
                        ×
                    </button>

                </div>

                <div className="stock-correction-product">

                    <h3>{product.name}</h3>

                    <p>
                        {product.sku} | {product.colour} |
                        {' '}{product.size}
                    </p>

                </div>

                <div className="stock-correction-current">

                    <span>Current System Inventory</span>

                    <strong>
                        {product.stock_quantity}
                    </strong>

                </div>

                <form
                    className="stock-correction-form"
                    onSubmit={handleSubmit}
                >

                    <label htmlFor="reported-quantity">
                        Actual Physical Quantity
                    </label>

                    <input
                        id="reported-quantity"
                        type="number"
                        min="0"
                        max="2147483647"
                        step="1"
                        placeholder="Enter physical quantity"
                        value={reportedQuantity}
                        onChange={e =>
                            setReportedQuantity(e.target.value)
                        }
                        disabled={submitting}
                        required
                    />

                    <label htmlFor="correction-reason">
                        Reason for Correction
                    </label>

                    <textarea
                        id="correction-reason"
                        placeholder="Explain why the inventory is incorrect..."
                        value={reason}
                        onChange={e => setReason(e.target.value)}
                        rows={4}
                        maxLength={1000}
                        disabled={submitting}
                        required
                    />

                    <span className="correction-character-count">
                        {reason.length}/1000 characters
                    </span>

                    <div className="stock-correction-information">
                        Your request must be reviewed by a manager
                        before inventory will be updated.
                        Submitting this request does not make
                        unavailable products eligible for purchase.
                    </div>

                    {error && (
                        <div
                            className="stock-correction-error"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    <div className="stock-correction-actions">

                        <button
                            type="button"
                            className="correction-cancel-button"
                            onClick={onClose}
                            disabled={submitting}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="correction-submit-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Submitting...'
                                : 'Submit Request'}
                        </button>

                    </div>

                </form>

            </section>

        </div>
    );
}

export default StockCorrectionForm;