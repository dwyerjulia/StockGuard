import type { ReportFilter } from '../types/ReportFilter';

interface ReportFiltersProps {
    filters: ReportFilter;
    onChange: (filters: ReportFilter) => void;
    employees: string[];
    onClear: () => void;
    productFilterEnabled: boolean;
}

function ReportFilters({
    filters,
    onChange,
    employees,
    onClear,
    productFilterEnabled
}: ReportFiltersProps) {

    const invalidDateRange =
        filters.startDate !== '' &&
        filters.endDate !== '' &&
        filters.startDate > filters.endDate;

    return (
        <section className="report-filters">

            <div className="report-filters-header">

                <div>
                    <h2>Report History Filters</h2>

                    <p>
                        Narrow down the records displayed below.
                    </p>
                </div>

                <button
                    className="report-clear-button"
                    onClick={onClear}
                >
                    Clear Filters
                </button>

            </div>

            <div className="report-filter-grid">

                <div className="report-filter-group">

                    <label htmlFor="report-start-date">
                        Start Date
                    </label>

                    <input
                        id="report-start-date"
                        type="date"
                        value={filters.startDate}
                        onChange={event =>
                            onChange({
                                ...filters,
                                startDate: event.target.value
                            })
                        }
                    />

                </div>

                <div className="report-filter-group">

                    <label htmlFor="report-end-date">
                        End Date
                    </label>

                    <input
                        id="report-end-date"
                        type="date"
                        value={filters.endDate}
                        onChange={event =>
                            onChange({
                                ...filters,
                                endDate: event.target.value
                            })
                        }
                    />

                </div>

                <div className="report-filter-group">

                    <label htmlFor="report-employee">
                        Employee
                    </label>

                    <select
                        id="report-employee"
                        value={filters.employee}
                        onChange={event =>
                            onChange({
                                ...filters,
                                employee: event.target.value
                            })
                        }
                    >

                        <option value="All">
                            All Employees
                        </option>

                        {employees.map(employee => (
                            <option
                                key={employee}
                                value={employee}
                            >
                                {employee}
                            </option>
                        ))}

                    </select>

                </div>

                <div className="report-filter-group">

                    <label htmlFor="report-product">
                        Product or SKU
                    </label>

                    <input
                        id="report-product"
                        type="text"
                        placeholder="Search products..."
                        value={filters.product}
                        disabled={!productFilterEnabled}
                        onChange={event =>
                            onChange({
                                ...filters,
                                product: event.target.value
                            })
                        }
                    />

                    {!productFilterEnabled && (
                        <small>
                            Available for blocked items and
                            inventory adjustments.
                        </small>
                    )}

                </div>

            </div>

            {invalidDateRange && (
                <p className="report-filter-error" role="alert">
                    The end date cannot be before the start date.
                </p>
            )}

        </section>
    );
}

export default ReportFilters;