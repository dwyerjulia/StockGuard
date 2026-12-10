import type { AdjustmentReport } from '../types/Report';

interface AdjustmentReportTableProps {
    adjustments: AdjustmentReport[];
}

function AdjustmentReportTable({
    adjustments
}: AdjustmentReportTableProps) {
    if (adjustments.length === 0) {
        return (
            <div className="report-empty">
                <h3>No inventory adjustments</h3>

                <p>
                    Stock correction requests will appear here.
                </p>
            </div>
        );
    }

    return (
        <div className="report-table-wrapper">

            <table className="report-table">

                <thead>
                    <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Previous</th>
                        <th>Reported</th>
                        <th>Approved</th>
                        <th>Change</th>
                        <th>Requested By</th>
                        <th>Reviewed By</th>
                        <th>Status</th>
                        <th>Submitted At</th>
                    </tr>
                </thead>

                <tbody>
                    {adjustments.map(adjustment => (
                        <tr key={adjustment.adjustment_id}>

                            <td>
                                <strong>
                                    {adjustment.product_name}
                                </strong>

                                <span className="report-table-detail">
                                    {adjustment.colour} |
                                    {' '}{adjustment.size}
                                </span>
                            </td>

                            <td>{adjustment.sku}</td>

                            <td>
                                {adjustment.previous_quantity}
                            </td>

                            <td>
                                {adjustment.reported_quantity}
                            </td>

                            <td>
                                {adjustment.approved_quantity ?? '—'}
                            </td>

                            <td
                                className={
                                    adjustment.quantity_change > 0
                                        ? 'report-positive'
                                        : adjustment.quantity_change < 0
                                            ? 'report-negative'
                                            : ''
                                }
                            >
                                {adjustment.status !== 'approved'
                                    ? '—'
                                    : adjustment.quantity_change > 0
                                        ? `+${adjustment.quantity_change}`
                                        : adjustment.quantity_change}
                            </td>

                            <td>
                                {adjustment.requested_by_name}
                            </td>

                            <td>
                                {adjustment.reviewed_by_name ?? '—'}
                            </td>

                            <td>
                                <span
                                    className={
                                        `report-status report-status-${adjustment.status}`
                                    }
                                >
                                    {adjustment.status}
                                </span>
                            </td>

                            <td>
                                {new Date(
                                    adjustment.created_at
                                ).toLocaleString()}
                            </td>

                        </tr>
                    ))}
                </tbody>

            </table>

        </div>
    );
}

export default AdjustmentReportTable;