import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import NodeCache from 'node-cache';
import { analyzeThreatIntelligence } from './services/threatIntel.js';
import { getNetworkInfo } from './services/networkTools.js';
import { getPortInfo } from './services/portScanning.js';
import { getGeolocation } from './services/geolocation.js';

dotenv.config();

const app = express();
const cache = new NodeCache({ stdTTL: 600 });

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/geolocation/:ip', async (req, res) => {
    try {
        const { ip } = req.params;
        const language = req.query.lang === 'en' ? 'en' : 'es';
        const cacheKey = `geolocation-${language}-${ip}`;
        const cached = cache.get(cacheKey);

        if (cached) {
            return res.json({ ...cached, cached: true });
        }

        const data = await getGeolocation(ip, language);
        cache.set(cacheKey, data);
        res.json({ ...data, cached: false });
    } catch (error: any) {
        console.error('Geolocation Error:', error);
        res.status(500).json({ error: error.message || 'Failed to fetch IP information' });
    }
});

app.get('/api/threat-intel/:ip', async (req, res) => {
    try {
        const { ip } = req.params;
        const cacheKey = `threat-${ip}`;
        const cached = cache.get(cacheKey);

        if (cached) {
            return res.json({ ...cached, cached: true });
        }

        const data = await analyzeThreatIntelligence(ip);
        cache.set(cacheKey, data);
        res.json({ ...data, cached: false });
    } catch (error: any) {
        console.error('Threat Intel Error:', error);
        res.status(500).json({ error: error.message || 'Failed to fetch threat intelligence' });
    }
});

app.get('/api/network/:ip', async (req, res) => {
    try {
        const { ip } = req.params;
        const cacheKey = `network-${ip}`;
        const cached = cache.get(cacheKey);

        if (cached) {
            return res.json({ ...cached, cached: true });
        }

        const data = await getNetworkInfo(ip);
        cache.set(cacheKey, data);
        res.json({ ...data, cached: false });
    } catch (error: any) {
        console.error('Network Info Error:', error);
        res.status(500).json({ error: error.message || 'Failed to fetch network information' });
    }
});

app.get('/api/ports/:ip', async (req, res) => {
    try {
        const { ip } = req.params;
        const cacheKey = `ports-${ip}`;
        const cached = cache.get(cacheKey);

        if (cached) {
            return res.json({ ...cached, cached: true });
        }

        const data = await getPortInfo(ip);
        cache.set(cacheKey, data);
        res.json({ ...data, cached: false });
    } catch (error: any) {
        console.error('Port Info Error:', error);
        res.status(500).json({ error: error.message || 'Failed to fetch port information' });
    }
});

app.get('/api/analyze/:ip', async (req, res) => {
    try {
        const { ip } = req.params;
        const cacheKey = `full-${ip}`;
        const cached = cache.get(cacheKey);

        if (cached) {
            return res.json({ ...cached, cached: true });
        }

        const [threatData, networkData, portData] = await Promise.allSettled([
            analyzeThreatIntelligence(ip),
            getNetworkInfo(ip),
            getPortInfo(ip)
        ]);

        const result = {
            threatIntel: threatData.status === 'fulfilled' ? threatData.value : null,
            network: networkData.status === 'fulfilled' ? networkData.value : null,
            ports: portData.status === 'fulfilled' ? portData.value : null,
        };

        cache.set(cacheKey, result);
        res.json({ ...result, cached: false });
    } catch (error: any) {
        console.error('Analysis Error:', error);
        res.status(500).json({ error: error.message || 'Failed to analyze IP' });
    }
});

export default app;
