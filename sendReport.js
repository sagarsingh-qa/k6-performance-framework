const fs = require('fs');
const path = require('path');

const {
    sendK6ReportEmail
} = require('./K6-Performance/utils/emailReporter');

(async () => {

    try {

        const reportsDir =
    path.join(
        __dirname,
        'K6-Performance',
        'reports'
    );

        const htmlFiles =
            fs.readdirSync(reportsDir)
                .filter(file =>
                    file.endsWith('.html')
                );

        if (htmlFiles.length === 0) {

            throw new Error(
                'No HTML reports found.'
            );
        }

        const latestReport = htmlFiles

            .map(file => ({
                file,
                time:
                    fs.statSync(
                        path.join(
                            reportsDir,
                            file
                        )
                    ).mtime.getTime()
            }))

            .sort((a, b) => b.time - a.time)[0];

        const reportPath =
            path.join(
                reportsDir,
                latestReport.file
            );

        const summaryPath =
            path.join(
                reportsDir,
                'performance-summary.json'
            );

        try {

        await sendK6ReportEmail(
                summaryPath,
                reportPath
            );

                console.log(
                 `✅ Email sent with report: ${latestReport.file}`
            );

            }
catch(err) {

    console.error(
        '❌ Failed to send email:',
        err
    );
}

        console.log(
            `✅ Email sent with report: ${latestReport.file}`
        );

    } catch (err) {

        console.error(
            '❌ Failed to send email:',
            err
        );
    }

})();