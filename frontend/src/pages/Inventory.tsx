import { useEffect, useRef, useState } from 'react';

import type { InventoryItem } from '../types/Inventory';

import type {
    InventoryAdjustment,
    ApprovalData,
    RejectionData
} from '../types/InventoryAdjustment';

import {
    getInventory,
    getCorrectionRequests,
    approveCorrectionRequest,
    rejectCorrectionRequest
} from '../services/api';

import ManagerInventorySummary
    from '../components/ManagerInventorySummary';

import InventoryFilters
    from '../components/InventoryFilters';

import InventoryTable
    from '../components/InventoryTable';

import CorrectionRequest
    from '../components/CorrectionRequest';

import CorrectionHistory
    from '../components/CorrectionHistory';

import '../styles/inventory.css';

type InventoryTab = 'inventory' | 'pending' | 'history';

function Inventory() {
    const [inventory, setInventory] =
        useState<InventoryItem[]>([]);

    const [requests, setRequests] =
        useState<InventoryAdjustment[]>([]);

    const [activeTab, setActiveTab] =
        useState<InventoryTab>('inventory');

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [stockStatus, setStockStatus] = useState('All');

    const [historyStatus, setHistoryStatus] =
        useState('All');

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [lastUpdated, setLastUpdated] =
        useState<Date | null>(null);

    const [dataStale, setDataStale] = useState(false);

    const actionInProgress = useRef(false);

    const loadDashboard = async () => {
        const [inventoryData, requestData] =
            await Promise.all([
                getInventory(),
                getCorrectionRequests()
            ]);

        setInventory(inventoryData);
        setRequests(requestData);
        setLastUpdated(new Date());
        setDataStale(false);
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                await loadDashboard();

            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : 'Unable to load inventory dashboard'
                );

                setDataStale(true);

            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleRefresh = async () => {
        if (actionInProgress.current) {
            return;
        }

        actionInProgress.current = true;

        setProcessing(true);
        setError('');
        setSuccess('');

        try {
            await loadDashboard();

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to refresh dashboard'
            );

            setDataStale(true);

        } finally {
            actionInProgress.current = false;
            setProcessing(false);
        }
    };

    const handleApprove = async (
        id: number,
        data: ApprovalData
    ) => {
        if (actionInProgress.current || dataStale) {
            return;
        }

        actionInProgress.current = true;

        setProcessing(true);
        setError('');
        setSuccess('');

        try {
            const response =
                await approveCorrectionRequest(id, data);

            setSuccess(response.message);

            try {
                await loadDashboard();

            } catch {
                setDataStale(true);

                setError(
                    'Request approved, but the dashboard could not refresh. Please refresh before reviewing another request.'
                );
            }

        } catch (error) {
            setDataStale(true);
            throw error;

        } finally {
            actionInProgress.current = false;
            setProcessing(false);
        }
    };

    const handleReject = async (
        id: number,
        data: RejectionData
    ) => {
        if (actionInProgress.current || dataStale) {
            return;
        }

        actionInProgress.current = true;

        setProcessing(true);
        setError('');
        setSuccess('');

        try {
            const response =
                await rejectCorrectionRequest(id, data);

            setSuccess(response.message);

            try {
                await loadDashboard();

            } catch {
                setDataStale(true);

                setError(
                    'Request rejected, but the dashboard could not refresh. Please refresh before reviewing another request.'
                );
            }

        } catch (error) {
            setDataStale(true);
            throw error;

        } finally {
            actionInProgress.current = false;
            setProcessing(false);
        }
    };

    const categories = Array.from(
        new Set(inventory.map(item => item.category))
    ).sort();

    const filteredInventory = inventory.filter(item => {
        const searchTerm = search.trim().toLowerCase();

        const matchesSearch =
            item.name.toLowerCase().includes(searchTerm) ||
            item.sku.toLowerCase().includes(searchTerm) ||
            item.colour.toLowerCase().includes(searchTerm) ||
            item.size.toLowerCase().includes(searchTerm);

        const matchesCategory =
            category === 'All' ||
            item.category === category;

        const matchesStatus =
            stockStatus === 'All' ||
            item.inventory_status === stockStatus;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesStatus
        );
    });

    const pendingRequests = requests.filter(
        request => request.status === 'pending'
    );

    const historyRequests = requests.filter(
        request =>
            request.status !== 'pending' &&
            (
                historyStatus === 'All' ||
                request.status === historyStatus
            )
    );

    const clearFilters = () => {
        setSearch('');
        setCategory('All');
        setStockStatus('All');
    };

    return (
        <main className="inventory-page">

            <div className="inventory-header">

                <div>
                    <h1>Inventory Management</h1>

                    <p>
                        Monitor stock levels and manage
                        inventory corrections.
                    </p>
                </div>

                <div className="inventory-refresh">

                    <button
                        className="inventory-primary-button"
                        onClick={handleRefresh}
                        disabled={loading || processing}
                    >
                        {processing
                            ? 'Processing...'
                            : 'Refresh Dashboard'}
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

            {success && (
                <div className="inventory-success" role="status">
                    {success}

                    <button onClick={() => setSuccess('')}>
                        Dismiss
                    </button>
                </div>
            )}

            {error && (
                <div className="inventory-error" role="alert">
                    {error}
                </div>
            )}

            {dataStale && (
                <div className="correction-warning" role="alert">
                    Dashboard information may be outdated.
                    Refresh the dashboard before reviewing requests.
                </div>
            )}

            {loading ? (
                <p className="inventory-loading">
                    Loading inventory dashboard...
                </p>
            ) : (
                <>

                    <ManagerInventorySummary
                        inventory={inventory}
                        pendingCount={pendingRequests.length}
                    />

                    <div className="inventory-tabs">

                        <button
                            className={
                                activeTab === 'inventory'
                                    ? 'inventory-tab active'
                                    : 'inventory-tab'
                            }
                            onClick={() =>
                                setActiveTab('inventory')
                            }
                        >
                            Inventory
                        </button>

                        <button
                            className={
                                activeTab === 'pending'
                                    ? 'inventory-tab active'
                                    : 'inventory-tab'
                            }
                            onClick={() =>
                                setActiveTab('pending')
                            }
                        >
                            Pending Requests
                            ({pendingRequests.length})
                        </button>

                        <button
                            className={
                                activeTab === 'history'
                                    ? 'inventory-tab active'
                                    : 'inventory-tab'
                            }
                            onClick={() =>
                                setActiveTab('history')
                            }
                        >
                            Adjustment History
                        </button>

                    </div>

                    {activeTab === 'inventory' && (
                        <section className="inventory-section">

                            <div className="inventory-section-header">
                                <h2>Inventory Overview</h2>

                                <span>
                                    Showing
                                    {' '}
                                    {filteredInventory.length}
                                    {' '}of{' '}
                                    {inventory.length} variants
                                </span>
                            </div>

                            <InventoryFilters
                                search={search}
                                setSearch={setSearch}
                                category={category}
                                setCategory={setCategory}
                                stockStatus={stockStatus}
                                setStockStatus={setStockStatus}
                                categories={categories}
                                clearFilters={clearFilters}
                            />

                            <InventoryTable
                                inventory={filteredInventory}
                            />

                        </section>
                    )}

                    {activeTab === 'pending' && (
                        <section className="inventory-section">

                            <div className="inventory-section-header">
                                <h2>Pending Correction Requests</h2>

                                <span>
                                    {pendingRequests.length}
                                    {' '}awaiting review
                                </span>
                            </div>

                            {pendingRequests.length === 0 ? (
                                <div className="inventory-empty">
                                    <h3>No pending requests</h3>

                                    <p>
                                        All correction requests
                                        have been reviewed.
                                    </p>
                                </div>
                            ) : (
                                <div className="correction-grid">

                                    {pendingRequests.map(request => (
                                        <CorrectionRequest
                                            key={request.adjustment_id}
                                            request={request}
                                            onApprove={handleApprove}
                                            onReject={handleReject}
                                            disabled={
                                                processing ||
                                                dataStale
                                            }
                                        />
                                    ))}

                                </div>
                            )}

                        </section>
                    )}

                    {activeTab === 'history' && (
                        <section className="inventory-section">

                            <div className="inventory-section-header">

                                <h2>Adjustment History</h2>

                                <select
                                    className="history-filter"
                                    aria-label="Filter adjustment history"
                                    value={historyStatus}
                                    onChange={e =>
                                        setHistoryStatus(e.target.value)
                                    }
                                >
                                    <option value="All">
                                        All Reviewed Requests
                                    </option>

                                    <option value="approved">
                                        Approved
                                    </option>

                                    <option value="rejected">
                                        Rejected
                                    </option>
                                </select>

                            </div>

                            <CorrectionHistory
                                requests={historyRequests}
                            />

                        </section>
                    )}

                </>
            )}

        </main>
    );
}

export default Inventory;