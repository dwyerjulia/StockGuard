interface ReportCardProps {
    title: string;
    value: string | number;
    description: string;
    variant?: 'default' | 'success' | 'warning' | 'danger';
}

function ReportCard({
    title,
    value,
    description,
    variant = 'default'
}: ReportCardProps) {
    return (
        <article className={`report-card report-${variant}`}>

            <span className="report-card-title">
                {title}
            </span>

            <h2>{value}</h2>

            <p>{description}</p>

        </article>
    );
}

export default ReportCard;