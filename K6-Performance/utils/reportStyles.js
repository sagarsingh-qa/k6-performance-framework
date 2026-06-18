export const reportStyles = `

body {
    font-family: Arial, sans-serif;
    background: #f3f4f6;
    padding: 40px;
    margin: 0;
}

.container {
    background: white;
    border-radius: 18px;
    padding: 40px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.08);
}

.report-header {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 8px;
}

.report-logo {
    width: 180px;
    height: auto;
    object-fit: contain;
}

.header-text {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.title {
    font-size: 38px;
    font-weight: bold;
    color: #5b21b6;
    margin-bottom: 0;
}

.subtitle {
    color: #6b7280;
    font-size: 18px;
    margin-bottom: 20px;
}

.overall-status {
    margin: 30px 0;
    padding: 20px;
    border-radius: 16px;
    text-align: center;
    font-size: 22px;
    font-weight: bold;
    color: white;
}

.overall-pass {
    background: linear-gradient(135deg, #16a34a, #22c55e);
}

.overall-fail {
    background: linear-gradient(135deg, #dc2626, #ef4444);
}

.meta-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
    margin-bottom: 40px;
}

.meta-grid div {
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    padding: 14px 18px;
    border-radius: 12px;
    font-size: 15px;
    color: #374151;
}

.meta-grid strong {
    color: #111827;
}

.kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 24px;
    margin-bottom: 50px;
}

.kpi-card {
    min-height: 140px;
    background: linear-gradient(135deg, #6d28d9, #7c3aed);
    color: white;
    padding: 28px;
    border-radius: 18px;
    box-shadow: 0 6px 20px rgba(0,0,0,0.12);
    transition: all 0.25s ease;

    display: flex;
    flex-direction: column;
    justify-content: center;
}
    .kpi-card:hover {
    transform: translateY(-6px);
}

.kpi-title {
    font-size: 18px;
    opacity: 0.9;
    margin-bottom: 12px;
}

.kpi-value {
    font-size: 30px;
    font-weight: bold;
    line-height: 1.2;
    word-break: break-word;
}

.chart-container {
    background: white;
    border-radius: 18px;
    padding: 30px;
    margin-bottom: 40px;
    box-shadow: 0 6px 20px rgba(0,0,0,0.08);
}

.section-title {
    font-size: 32px;
    font-weight: bold;
    margin-bottom: 20px;
    color: #111827;
}

.table {
    width: 100%;
    border-collapse: collapse;
    background: white;
    overflow: hidden;
    border-radius: 14px;
}

.table th {
    position: sticky;
    top: 0;
    background: linear-gradient(135deg, #6d28d9, #7c3aed);
    color: white;
    padding: 18px;
    text-align: center;
    font-size: 17px;
}

.table td {
    padding: 18px;
    border-bottom: 1px solid #e5e7eb;
    text-align: center;
    font-size: 16px;
}

.table td:first-child {
    text-align: left;
    font-weight: 600;
}

.table tr:hover {
    background: #f9fafb;
}

.status-pill {
    color: white;
    padding: 10px 18px;
    border-radius: 999px;
    font-weight: bold;
    font-size: 14px;
}

.footer {
    margin-top: 50px;
    text-align: center;
    color: #6b7280;
    font-size: 15px;
}

.chart-container {
    height: 450px;
}

.breach-container {
    margin-bottom: 40px;
}

.breach-item {
    background: #fef2f2;
    border-left: 6px solid #ef4444;
    padding: 18px;
    border-radius: 12px;
    margin-bottom: 16px;
    color: #991b1b;
    font-weight: 600;
}

.breach-pass {
    background: #f0fdf4;
    border-left: 6px solid #22c55e;
    padding: 18px;
    border-radius: 12px;
    color: #166534;
    font-weight: 600;
}

@media screen and (max-width: 1200px) {

    .kpi-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media screen and (max-width: 768px) {

    body {
        padding: 20px;
    }

    .container {
        padding: 24px;
    }

    .meta-grid {
        grid-template-columns: 1fr;
    }

    .kpi-grid {
        grid-template-columns: 1fr;
    }

    .report-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
    }

    .report-logo {
        width: 150px;
    }

    .title {
        font-size: 32px;
    }

    .subtitle {
        font-size: 16px;
    }

    .kpi-value {
        font-size: 26px;
    }

    .table th,
    .table td {
        padding: 12px;
        font-size: 14px;
    }
}

`;