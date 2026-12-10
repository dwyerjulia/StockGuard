import { useEffect, useRef, useState } from 'react';

import type {
    ReportSummary as ReportSummaryData,
    DailyReport,
    BlockedSale,
    AdjustmentReport,
    SalesHistory
} from '../types/Report';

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
                            Sales History ({sales.length})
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
                            Blocked Items ({blockedSales.length})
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
                            ({adjustments.length})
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
                                        {sales.length} records
                                    </span>
                                </div>

                                <SalesHistoryTable
                                    sales={sales}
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
                                        {blockedSales.length} records
                                    </span>
                                </div>

                                <BlockedSalesTable
                                    attempts={blockedSales}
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
                                        {adjustments.length} records
                                    </span>
                                </div>

                                <AdjustmentReportTable
                                    adjustments={adjustments}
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