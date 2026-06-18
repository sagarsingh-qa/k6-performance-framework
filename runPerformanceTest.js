const { execSync } = require('child_process');

const scenario = process.argv[2];
const cloudEnabled = process.env.CLOUD === 'true';

const k6Command = cloudEnabled
    ? `k6 cloud run "${scenario}"`
    : `k6 run "${scenario}"`;


if (!scenario) {
    console.error('Please provide scenario path');
    process.exit(1);
}

let testFailed = false;

try {

    execSync(
        'node -e "const cfg=require(\'./playwright.config.js\'); require(\'./global-setup.js\')(cfg);"',
        {
            stdio: 'inherit'
        }
    );

    execSync(
    k6Command,
    {
        stdio: 'inherit'
    }
);

}
catch (err) {

    testFailed = true;

    console.log(
        '⚠️ K6 execution completed with threshold failures.'
    );
}

try {

    execSync(
        'node sendReport.js',
        {
            stdio: 'inherit'
        }
    );

}
catch (err) {

    console.error(
        '❌ Email sending failed:',
        err.message
    );
}

if (testFailed) {
    process.exit(1);
}