import type { BlockedSale } from '../types/Report';

interface BlockedSalesTableProps {
    attempts: BlockedSale[];
}

function BlockedSalesTable({
    attempts
}: BlockedSalesTableProps) {
    if (attempts.length === 0) {
        return (
            <div className="report-empty">
                <h3>No blocked checkout items</h3>

                <p>
                    Insufficient inventory checkout attempts
                    will appear here.
                </p>
            </div>
        );
    }

    return (
        <div className="report-table-wrapper">

            <table className="report-table">

                <thead>
                    <tr>
                        <th>Attempt ID</th>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Employee</th>
                        <th>Requested</th>
                        <th>Available</th>
                        <th>Excess</th>
                        <th>Date and Time</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    {attempts.map(attempt => (
                        <tr key={attempt.attempt_id}>

                            <td>#{attempt.attempt_id}</td>

                            <td>
                                <strong>
                                    {attempt.product_name}
                                </strong>

                                <span className="report-table-detail">
                                    {attempt.colour} |
                                    {' '}{attempt.size}
                                </span>
                            </td>

                            <td>{attempt.sku}</td>

                            <td>{attempt.employee_name}</td>

                            <td>
                                {attempt.requested_quantity}
                            </td>

                            <td>
                                {attempt.available_quantity}
                            </td>

                            <td className="report-negative">
                                {attempt.excess_quantity}
                            </td>

                            <td>
                                {new Date(
                                    attempt.created_at
                                ).toLocaleString()}
                            </td>

                            <td>
                                <span className="report-status report-status-danger">
                                    Blocked
                                </span>
                            </td>

                        </tr>
                    ))}
                </tbody>

            </table>

        </div>
    );
}

export default BlockedSalesTable;