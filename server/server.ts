import app from './app.js';

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API endpoints available at http://localhost:${PORT}/api/`);

    const hasKeys = {
        abuseipdb: !!process.env.ABUSEIPDB_API_KEY,
        virustotal: !!process.env.VIRUSTOTAL_API_KEY,
        ipqualityscore: !!process.env.IPQUALITYSCORE_API_KEY,
        alienvault: !!process.env.ALIENVALUT_OTX_API_KEY,
        shodan: !!process.env.SHODAN_API_KEY,
    };

    console.log('API keys configured:', hasKeys);
});
