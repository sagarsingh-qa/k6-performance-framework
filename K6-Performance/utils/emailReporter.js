const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
require('dotenv').config(); // for EMAIL_USER & EMAIL_PASS

console.log(process.env.EMAIL_USER);
console.log(process.env.EMAIL_TO);


async function sendK6ReportEmail(summaryFilePath, reportFilePath) {

    try {

        const summary = JSON.parse(
            fs.readFileSync(summaryFilePath, 'utf8')
        );

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const overallColor =
            summary.status === 'PASSED'
                ? '#22c55e'
                : '#ef4444';

        const breachSection =
            summary.breaches && summary.breaches.length > 0
                ? summary.breaches
                    .map(item => `
                        <li style="color:#dc2626;margin-bottom:8px;">
                            ${item}
                        </li>
                    `)
                    .join('')
                : `
                    <li style="color:#16a34a;">
                        No SLA Breaches Detected
                    </li>
                `;

        const logoPath = path.resolve(
            __dirname,
            '..',
            'MilanaLogoDark.png'
        );

        const hasLogo = fs.existsSync(logoPath);

        const html = `
<!DOCTYPE html>
<html>

<head>
<meta charset="UTF-8">
<title>Milana Performance Report</title>
</head>

<body style="
    font-family: Arial, sans-serif;
    background:#f3f4f6;
    padding:20px;
    margin:0;
">

<div style="
    max-width:900px;
    margin:auto;
    background:#ffffff;
    border-radius:12px;
    padding:30px;
    box-shadow:0 4px 12px rgba(0,0,0,0.1);
">

    <div style="
        display:flex;
        align-items:center;
        gap:16px;
        margin-bottom:18px;
        flex-wrap:wrap;
    ">

        ${hasLogo
            ? `
                <img
                    src="cid:milana-logo"
                    alt="Milana"
                    style="width:170px;height:auto;display:block;"
                />
            `
            : ''
        }

        <div>

            <h1 style="
                color:#5b21b6;
                margin:0;
                line-height:1.2;
            ">
                Milana API Performance Report
            </h1>

            <div style="
                color:#6b7280;
                font-size:14px;
                margin-top:6px;
            ">
                Case Management Platform | Automated QA Performance Results
            </div>

        </div>

    </div>

    <div style="
        background:${overallColor};
        color:white;
        padding:16px;
        border-radius:8px;
        font-size:22px;
        font-weight:bold;
        text-align:center;
        margin-bottom:25px;
    ">
        PERFORMANCE TEST STATUS: ${summary.status}
    </div>

    <h2 style="margin-bottom:15px;">
        Execution Summary
    </h2>

    <table
        cellpadding="10"
        cellspacing="0"
        width="100%"
        style="
            border-collapse:collapse;
            margin-bottom:30px;
            border:1px solid #e5e7eb;
        "
    >

        <tr>
            <td><b>Environment</b></td>
            <td>${summary.environment || 'N/A'}</td>
        </tr>

        <tr>
            <td><b>Virtual Users</b></td>
            <td>${summary.vus || 0}</td>
        </tr>

        <tr>
            <td><b>Iterations</b></td>
            <td>${summary.iterations || 0}</td>
        </tr>

        <tr>
            <td><b>Total Requests</b></td>
            <td>${summary.totalRequests || 0}</td>
        </tr>

        <tr>
            <td><b>Failed Requests</b></td>
            <td>${summary.failedRequests || 0}</td>
        </tr>

        <tr>
            <td><b>SLA Breaches</b></td>
            <td>${summary.slaBreaches ??
                summary.breaches?.length ??
                0
                }
            </td>
        </tr>

        <tr>
            <td><b>Success Rate</b></td>
            <td>${summary.successRate || '0.00'}%</td>
        </tr>

        <tr>
            <td><b>Average Response Time</b></td>
            <td>${summary.avgResponse || 0} ms</td>
        </tr>

        <tr>
            <td><b>P95 Response Time</b></td>
            <td>${summary.p95Response || 0} ms</td>
        </tr>

        <tr>
            <td><b>Max Workflow Duration</b></td>
            <td>${summary.maxWorkflowDuration || 0} ms</td>
        </tr>

        <tr>
            <td><b>Execution Time</b></td>
            <td>${summary.executedAt || new Date().toLocaleString()}</td>
        </tr>

    </table>

    <h2>
        SLA Breach Summary
    </h2>

    <ul>
        ${breachSection}
    </ul>

    <div style="
        margin-top:30px;
        padding:15px;
        background:#eef2ff;
        border-left:4px solid #5b21b6;
        border-radius:6px;
    ">
        Detailed HTML report is attached with this email.
    </div>

</div>

</body>
</html>
`;

        await transporter.sendMail({

            from: `"Milana Performance Framework" <${process.env.EMAIL_USER}>`,

            to: process.env.EMAIL_TO,

            subject: `Milana Performance Test Results - ${summary.status}`,

            html,

            attachments: [
                {
                    filename: path.basename(reportFilePath),
                    path: reportFilePath
                },
                ...(hasLogo
                    ? [
                        {
                            filename: 'MilanaLogoDark.png',
                            path: logoPath,
                            cid: 'milana-logo'
                        }
                    ]
                    : []
                )
            ]
        });

        console.log(
            '✅ Performance report email sent successfully.'
        );

    } catch (err) {

        console.error(
            '❌ Failed to send performance report email:',
            err
        );

        throw err;
    }
}

module.exports = {
    sendK6ReportEmail
};