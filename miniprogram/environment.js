let BASE_URL;
let ENV;
const FILE_BASE = 'https://mttm002.com/api/v1/files';
const PARLLAY_URL = "https://api.parllay.cn/v2.1";

// const env = 'dev';
const env = 'pro';

if (env === 'dev') {
    BASE_URL = 'https://localhost:3000';
    ENV = 'cloud1-3gcdj2k5133a85bd';
} else {
    BASE_URL = 'https://mttm002.com/api';
    ENV = 'datwyler-prod-9gvxqsjfa251c868';
}

module.exports = {
    BASE_URL,
    ENV,
    FILE_BASE,
    PARLLAY_URL,
};
