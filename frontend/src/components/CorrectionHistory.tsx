import type {
    InventoryAdjustment
} from '../types/InventoryAdjustment';

interface CorrectionHistoryProps {
    requests: InventoryAdjustment[];
}

function CorrectionHistory({
    requests
}: CorrectionHistoryProps) {
    if (requests.length === 0) {
        return (
            <div className="inventory-empty">
                <h3>No adjustment history</h3>
                <p>Reviewed correction requests will appear here.</p>
            </div>
        );
    }

    return (
        <div className="inventory-table-wrapper">

            <table className="inventory-table history-table">

                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Previous</th>
                        <th>Reported</th>
                        <th>Approved</th>
                        <th>Requested By</th>
                        <th>Reviewed By</th>
                        <th>Status</th>
                        <th>Reason</th>
                        <th>Review Notes</th>
                        <th>Reviewed At</th>
                    </tr>
                </thead>

                <tbody>
                    {requests.map(request => (
                        <tr key={request.adjustment_id}>

                            <td>
                                <strong>
                                    {request.product_name}
                                </strong>

                                <span className="history-sku">
                                    {request.sku}
                                </span>
                            </td>

                            <td>{request.previous_quantity}</td>

                            <td>{request.reported_quantity}</td>

                            <td>
                                {request.approved_quantity ?? '—'}
                            </td>

                            <td>{request.requested_by_name}</td>

                            <td>
                                {request.reviewed_by_name ?? '—'}
                            </td>

                            <td>
                                <span
                                    className={
                                        `correction-status status-${request.status}`
                                    }
                                >
                                    {request.status}
                                </span>
                            </td>

                            <td className="history-notes">
                                {request.reason}
                            </td>

                            <td className="history-notes">
                                {request.review_notes || '—'}
                            </td>

                            <td>
                                {request.reviewed_at
                                    ? new Date(
                                        request.reviewed_at
                                    ).toLocaleString()
                                    : '—'}
                            </td>

                        </tr>
                    ))}
                </tbody>

            </table>

        </div>
    );
}

export default CorrectionHistory;