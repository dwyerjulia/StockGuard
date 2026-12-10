import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

import type { DailyReport } from '../types/Report';

interface DailyActivityChartProps {
    data: DailyReport[];
}

function DailyActivityChart({
    data
}: DailyActivityChartProps) {
    const chartData = data.map(day => ({
        date: new Date(
            `${day.report_date}T00:00:00Z`
        ).toLocaleDateString('en-CA', {
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC'
        }),

        successful_sales: day.successful_sales,
        blocked_items: day.blocked_items
    }));

    return (
        <section className="report-chart-section">

            <div className="report-section-header">

                <div>
                    <h2>Daily Transaction Activity</h2>

                    <p>
                        Successful sales and blocked checkout
                        items over the last seven days.
                    </p>
                </div>

            </div>

            <div className="report-chart">

                <ResponsiveContainer
                    width="100%"
                    height="100%"
                >

                    <BarChart
                        data={chartData}
                        margin={{
                            top: 15,
                            right: 20,
                            left: 0,
                            bottom: 10
                        }}
                    >

                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#dce5df"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 12 }}
                        />

                        <YAxis
                            allowDecimals={false}
                            tick={{ fontSize: 12 }}
                        />

                        <Tooltip />

                        <Legend />

                        <Bar
                            dataKey="successful_sales"
                            name="Successful Sales"
                            fill="#39816b"
                            radius={[4, 4, 0, 0]}
                        />

                        <Bar
                            dataKey="blocked_items"
                            name="Blocked Checkout Items"
                            fill="#c69a3d"
                            radius={[4, 4, 0, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>

            </div>

        </section>
    );
}

export default DailyActivityChart;