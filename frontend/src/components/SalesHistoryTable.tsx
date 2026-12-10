import type { SalesHistory } from '../types/Report';

interface SalesHistoryTableProps {
    sales: SalesHistory[];
}

function SalesHistoryTable({
    sales
}: SalesHistoryTableProps) {
    if (sales.length === 0) {
        return (
            <div className="report-empty">
                <h3>No sales found</h3>
                <p>Completed sales will appear here.</p>
            </div>
        );
    }

    return (
        <div className="report-table-wrapper">

            <table className="report-table">

                <thead>
                    <tr>
                        <th>Sale ID</th>
                        <th>Employee</th>
                        <th>Total Amount</th>
                        <th>Date and Time</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    {sales.map(sale => (
                        <tr key={sale.sale_id}>

                            <td>#{sale.sale_id}</td>

                            <td>{sale.employee_name}</td>

                            <td className="report-money">
                                ${Number(
                                    sale.total_amount
                                ).toFixed(2)}
                            </td>

                            <td>
                                {new Date(
                                    sale.created_at
                                ).toLocaleString()}
                            </td>

                            <td>
                                <span className="report-status report-status-success">
                                    Completed
                                </span>
                            </td>

                        </tr>
                    ))}
                </tbody>

            </table>

        </div>
    );
}

export default SalesHistoryTable;