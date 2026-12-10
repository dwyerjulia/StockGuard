import { useEffect, useRef, useState } from 'react';

import type {
    ReportSummary as ReportSummaryData,
    DailyReport,
    BlockedSale,
    AdjustmentReport,
    SalesHistory
} from '../types/Report';

import type { ReportFilter } from '../types/ReportFilter';

import {
    getReportSummary,
    getDailyReport,
    getBlockedSales,
    getAdjustmentReport,
    getSalesHistory
} from '../services/api';

import ReportSummary from '../components/ReportSummary';
import DailyActivityChart from '../components/DailyActivityChart';
import SalesHistoryTable from '../components/SalesHistoryTable';
import BlockedSalesTable from '../components/BlockedSalesTable';
import AdjustmentReportTable from '../components/AdjustmentReportTable';
import ReportFilters from '../components/ReportFilters';

import '../styles/reports.css';

type ReportTab = 'sales' | 'blocked' | 'adjustments';

function Reports() {
    const [summary, setSummary] =
        useState<ReportSummaryData | null>(null);

    const [dailyReport, setDailyReport] =
        useState<DailyReport[]>([]);

    const [sales, setSales] =
        useState<SalesHistory[]>([]);

    const [blockedSales, setBlockedSales] =
        useState<BlockedSale[]>([]);

    const [adjustments, setAdjustments] =
        useState<AdjustmentReport[]>([]);

    const [activeTab, setActiveTab] =
        useState<ReportTab>('sales');

    const [filters, setFilters] = useState<ReportFilter>({
        startDate: '',
        endDate: '',
        employee: 'All',
        product: ''
    });

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const [lastUpdated, setLastUpdated] =
        useState<Date | null>(null);

    const refreshInProgress = useRef(false);

    const loadReports = async () => {
        const [
            summaryData,
            dailyData,
            salesData,
            blockedData,
            adjustmentData
        ] = await Promise.all([
            getReportSummary(),
            getDailyReport(),
            getSalesHistory(),
            getBlockedSales(),
            getAdjustmentReport()
        ]);

        setSummary(summaryData);
        setDailyReport(dailyData);
        setSales(salesData);
        setBlockedSales(blockedData);
        setAdjustments(adjustmentData);

        setLastUpdated(new Date());
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                await loadReports();

            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : 'Unable to load reports'
                );

            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleRefresh = async () => {
        if (refreshInProgress.current) {
            return;
        }

        refreshInProgress.current = true;

        setRefreshing(true);
        setError('');

        try {
            await loadReports();

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to refresh reports'
            );

        } finally {
            refreshInProgress.current = false;
            setRefreshing(false);
        }
    };

    const clearFilters = () => {
        setFilters({
            startDate: '',
            endDate: '',
            employee: 'All',
            product: ''
        });
    };

    const employees = Array.from(
        new Set([
            ...sales.map(sale => sale.employee_name),

            ...blockedSales.map(
                attempt => attempt.employee_name
            ),

            ...adjustments.map(
                adjustment => adjustment.requested_by_name
            )
        ])
    ).sort();

    const invalidDateRange =
        filters.startDate !== '' &&
        filters.endDate !== '' &&
        filters.startDate > filters.endDate;

    const matchesDateRange = (dateString: string) => {
        if (invalidDateRange) {
            return false;
        }

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) {
            return false;
        }

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, '0');

        const day = String(
            date.getDate()
        ).padStart(2, '0');

        const recordDate = `${year}-${month}-${day}`;

        const matchesStart =
            filters.startDate === '' ||
            recordDate >= filters.startDate;

        const matchesEnd =
            filters.endDate === '' ||
            recordDate <= filters.endDate;

        return matchesStart && matchesEnd;
    };

    const matchesEmployee = (employeeName: string) => {
        return (
            filters.employee === 'All' ||
            employeeName === filters.employee
        );
    };

    const matchesProduct = (
        productName: string,
        sku: string
    ) => {
        const searchTerm =
            filters.product.trim().toLowerCase();

        return (
            searchTerm === '' ||
            productName.toLowerCase().includes(searchTerm) ||
            sku.toLowerCase().includes(searchTerm)
        );
    };

    const filteredSales = sales.filter(sale => {
        return (
            matchesDateRange(sale.created_at) &&
            matchesEmployee(sale.employee_name)
        );
    });

    const filteredBlockedSales = blockedSales.filter(attempt => {
        return (
            matchesDateRange(attempt.created_at) &&
            matchesEmployee(attempt.employee_name) &&
            matchesProduct(
                attempt.product_name,
                attempt.sku
            )
        );
    });

    const filteredAdjustments = adjustments.filter(adjustment => {
        return (
            matchesDateRange(adjustment.created_at) &&
            matchesEmployee(adjustment.requested_by_name) &&
            matchesProduct(
                adjustment.product_name,
                adjustment.sku
            )
        );
    });

    return (
        <main className="reports-page">

            <div className="reports-header">

                <div>
                    <h1>Reports & Analytics</h1>

                    <p>
                        Monitor sales performance and
                        inventory protection.
                    </p>
                </div>

                <div className="reports-refresh">

                    <button
                        className="reports-refresh-button"
                        onClick={handleRefresh}
                        disabled={loading || refreshing}
                    >
                        {refreshing
                            ? 'Refreshing...'
                            : 'Refresh Reports'}
                    </button>

                    {lastUpdated && (
                        <span>
                            Last updated:
                            {' '}
                            {lastUpdated.toLocaleTimeString()}
                        </span>
                    )}

                </div>

            </div>

            {error && (
                <div className="reports-error" role="alert">

                    {error}

                    {summary && (
                        <p>
                            Previously loaded report information
                            may be outdated.
                        </p>
                    )}

                </div>
            )}

            {loading ? (
                <p className="reports-loading">
                    Loading reports and analytics...
                </p>
            ) : summary ? (
                <>

                    <div className="report-period-label">
                        Summary statistics: All-time activity.
                        Negative inventory: Current stock.
                    </div>

                    <ReportSummary summary={summary} />

                    <DailyActivityChart data={dailyReport} />

                    <section className="report-correction-overview">

                        <h2>Correction Request Overview</h2>

                        <div className="report-correction-grid">

                            <div className="report-correction-stat">

                                <span>Pending Requests</span>

                                <strong className="report-pending">
                                    {summary.pending_corrections}
                                </strong>

                            </div>

                            <div className="report-correction-stat">

                                <span>Approved Requests</span>

                                <strong className="report-positive">
                                    {summary.approved_corrections}
                                </strong>

                            </div>

                            <div className="report-correction-stat">

                                <span>Rejected Requests</span>

                                <strong className="report-negative">
                                    {summary.rejected_corrections}
                                </strong>

                            </div>

                        </div>

                    </section>

                    <ReportFilters
                        filters={filters}
                        onChange={setFilters}
                        employees={employees}
                        onClear={clearFilters}
                        productFilterEnabled={activeTab !== 'sales'}
                    />

                    <div className="reports-tabs">

                        <button
                            className={
                                activeTab === 'sales'
                                    ? 'reports-tab active'
                                    : 'reports-tab'
                            }
                            onClick={() =>
                                setActiveTab('sales')
                            }
                        >
                            Sales History ({filteredSales.length})
                        </button>

                        <button
                            className={
                                activeTab === 'blocked'
                                    ? 'reports-tab active'
                                    : 'reports-tab'
                            }
                            onClick={() =>
                                setActiveTab('blocked')
                            }
                        >
                            Blocked Items
                            ({filteredBlockedSales.length})
                        </button>

                        <button
                            className={
                                activeTab === 'adjustments'
                                    ? 'reports-tab active'
                                    : 'reports-tab'
                            }
                            onClick={() =>
                                setActiveTab('adjustments')
                            }
                        >
                            Inventory Adjustments
                            ({filteredAdjustments.length})
                        </button>

                    </div>

                    <section className="report-history-section">

                        {activeTab === 'sales' && (
                            <>

                                <div className="report-section-header">

                                    <div>
                                        <h2>Successful Sales</h2>

                                        <p>
                                            Completed checkout transactions.
                                        </p>
                                    </div>

                                    <span>
                                        Showing {filteredSales.length} of
                                        {' '}{sales.length} records
                                    </span>

                                </div>

                                <SalesHistoryTable
                                    sales={filteredSales}
                                />

                            </>
                        )}

                        {activeTab === 'blocked' && (
                            <>

                                <div className="report-section-header">

                                    <div>
                                        <h2>Blocked Checkout Items</h2>

                                        <p>
                                            Products prevented from being
                                            sold due to insufficient inventory.
                                        </p>
                                    </div>

                                    <span>
                                        Showing {filteredBlockedSales.length} of
                                        {' '}{blockedSales.length} records
                                    </span>

                                </div>

                                <BlockedSalesTable
                                    attempts={filteredBlockedSales}
                                />

                            </>
                        )}

                        {activeTab === 'adjustments' && (
                            <>

                                <div className="report-section-header">

                                    <div>
                                        <h2>Inventory Adjustment Report</h2>

                                        <p>
                                            Review the impact of stock
                                            correction requests.
                                        </p>
                                    </div>

                                    <span>
                                        Showing {filteredAdjustments.length} of
                                        {' '}{adjustments.length} records
                                    </span>

                                </div>

                                <AdjustmentReportTable
                                    adjustments={filteredAdjustments}
                                />

                            </>
                        )}

                    </section>

                </>
            ) : (
                <div className="report-empty">

                    <h3>Reports unavailable</h3>

                    <p>
                        Click Refresh Reports to try again.
                    </p>

                </div>
            )}

        </main>
    );
}

export default Reports;