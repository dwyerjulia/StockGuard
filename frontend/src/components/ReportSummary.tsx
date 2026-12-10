import type {
    ReportSummary as ReportSummaryData
} from '../types/Report';

import ReportCard from './ReportCard';

interface ReportSummaryProps {
    summary: ReportSummaryData;
}

function ReportSummary({
    summary
}: ReportSummaryProps) {
    return (
        <div className="report-summary">

            <ReportCard
                title="Total Revenue"
                value={
                    `$${Number(summary.total_revenue).toFixed(2)}`
                }
                description="Total value of completed sales"
            />

            <ReportCard
                title="Successful Sales"
                value={summary.successful_sales}
                description="Completed checkout transactions"
                variant="success"
            />

            <ReportCard
                title="Units Sold"
                value={summary.units_sold}
                description="Total individual items purchased"
            />

            <ReportCard
                title="Blocked Checkout Items"
                value={summary.blocked_items}
                description="Insufficient-stock items blocked at checkout"
                variant="warning"
            />

            <ReportCard
                title="Approved Corrections"
                value={summary.approved_corrections}
                description="Manager-approved inventory adjustments"
                variant="success"
            />

            <ReportCard
                title="Negative Inventory Records"
                value={summary.negative_inventory_records}
                description={
                    summary.negative_inventory_records === 0
                        ? 'No negative inventory detected'
                        : 'Inventory requires investigation'
                }
                variant={
                    summary.negative_inventory_records === 0
                        ? 'success'
                        : 'danger'
                }
            />

        </div>
    );
}

export default ReportSummary;