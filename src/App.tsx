import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, ArrowRight, Clock, Database, ExternalLink, Globe, Languages, MapPin, Moon, Network, Search, Server, Shield, Sun } from 'lucide-react';
import { ThreatIntelCard } from './components/ThreatIntelCard';
import { DnsRecordsTable } from './components/DnsRecordsTable';
import { PortVisualization } from './components/PortVisualization';
import { WhoisInfo } from './components/WhoisInfo';
import { ExportMenu } from './components/ExportMenu';
import { NetworkGlobe } from './components/NetworkGlobe';
import { useLanguage } from './i18n';
import type { ExportData } from './utils/exportHelpers';
import type { Translations } from './i18n';

interface NetworkInfo {
  asn?: {
    number?: string;
    name?: string;
    country?: string;
  };
  dns?: React.ComponentProps<typeof DnsRecordsTable>['data'];
  reverseDns?: string[];
  whois?: Record<string, unknown>;
}

interface IPInfo {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  country_code?: string;
  postal?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  isp?: string;
  org?: string;
  as?: string;
  asname?: string;
  continent_code?: string;
  currency?: string;
  languages?: string;
  mobile?: boolean;
  proxy?: boolean;
  hosting?: boolean;
  query?: string;
  status?: string;
  regionName?: string;
  zip?: string;
  lat?: number;
  lon?: number;
}

function App() {
  const { language, setLanguage, t } = useLanguage();
  const [ip, setIp] = useState('');
  const [ipInfo, setIpInfo] = useState<IPInfo | null>(null);
  const [threatIntel, setThreatIntel] = useState<React.ComponentProps<typeof ThreatIntelCard>['data']>(null);
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);
  const [portInfo, setPortInfo] = useState<React.ComponentProps<typeof PortVisualization>['data']>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<keyof Translations['errors'] | ''>('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [userIP, setUserIP] = useState('');
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    getUserIP();
    const history = localStorage.getItem('ipSearchHistory');
    if (history) {
      setSearchHistory(JSON.parse(history));
    }

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setDarkMode(savedTheme === 'dark');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
  }, [darkMode]);

  const getUserIP = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      setUserIP(data.ip);
    } catch {
      console.log('Could not fetch user IP');
    }
  };

  const validateIP = (ip: string): boolean => {
    const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    const ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;

    return ipv4Regex.test(ip) || ipv6Regex.test(ip);
  };

  const fetchIPInfo = async (targetIP: string) => {
    setLoading(true);
    setError('');
    setIpInfo(null);
    setThreatIntel(null);
    setNetworkInfo(null);
    setPortInfo(null);

    if (!validateIP(targetIP)) {
      setError('invalid');
      setLoading(false);
      return;
    }

    try {
      const ipApiResponse = await fetch(`http://ip-api.com/json/${targetIP}?lang=${language}&fields=status,message,continent,continentCode,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,asname,mobile,proxy,hosting,query`);
      const ipApiData = await ipApiResponse.json();

      if (ipApiData.status !== 'fail') {
        setIpInfo({ ...ipApiData, ip: ipApiData.query || targetIP, country_code: ipApiData.countryCode });
      }

      const [threatRes, networkRes, portsRes] = await Promise.allSettled([
        fetch(`/api/threat-intel/${targetIP}`).then(r => r.json()),
        fetch(`/api/network/${targetIP}`).then(r => r.json()),
        fetch(`/api/ports/${targetIP}`).then(r => r.json()),
      ]);

      if (threatRes.status === 'fulfilled' && !threatRes.value.error) {
        setThreatIntel(threatRes.value);
      }

      if (networkRes.status === 'fulfilled' && !networkRes.value.error) {
        setNetworkInfo(networkRes.value);
      }

      if (portsRes.status === 'fulfilled' && !portsRes.value.error) {
        setPortInfo(portsRes.value);
      }

      const newHistory = [targetIP, ...searchHistory.filter(h => h !== targetIP)].slice(0, 10);
      setSearchHistory(newHistory);
      localStorage.setItem('ipSearchHistory', JSON.stringify(newHistory));
    } catch (err) {
      console.error('Error fetching IP info:', err);
      setError('fetch');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ip.trim()) {
      fetchIPInfo(ip.trim());
    }
  };

  const exportData: ExportData = {
    ip: ipInfo?.ip || ip,
    timestamp: new Date().toISOString(),
    ipInfo,
    threatIntel,
    networkInfo,
    portInfo,
  };

  const LoadingSkeleton = () => (
    <div className="animate-pulse space-y-3">
      <div className="loading-line w-3/4"></div>
      <div className="loading-line w-1/2"></div>
      <div className="loading-line w-2/3"></div>
    </div>
  );

  const displayIP = ipInfo?.query || ipInfo?.ip || ip || userIP || '203.0.113.42';

  return (
    <div className="app-shell">
      <div className="background-grid" aria-hidden="true"></div>

      <header className="topbar">
        <div className="page-container topbar-inner">
          <div className="brand">
            <span className="brand-mark"><Shield size={19} strokeWidth={1.8} /></span>
            <span className="brand-copy">
              <strong>{t.brandName}</strong>
              <span>{t.brandSubtitle}</span>
            </span>
          </div>
          <div className="topbar-actions">
            {userIP && (
              <div className="user-ip">
                <span>{t.yourIP}</span>
                <strong>{userIP}</strong>
              </div>
            )}
            <div className="language-switch" role="group" aria-label={t.languageSelector}>
              <Languages size={15} aria-hidden="true" />
              <button type="button" className={language === 'es' ? 'active' : ''} onClick={() => setLanguage('es')} aria-pressed={language === 'es'}>ES</button>
              <button type="button" className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')} aria-pressed={language === 'en'}>EN</button>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="theme-toggle"
              title={darkMode ? t.lightTheme : t.darkTheme}
              aria-label={darkMode ? t.lightTheme : t.darkTheme}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main className="page-container main-content">
        <section className="hero-card">
          <div className="hero-visual">
            <div className="hero-copy">
              <h1>{t.titleLine1}<br /><span>{t.titleLine2}</span></h1>
              <p>{t.heroSubtitle}</p>
            </div>

            <div className="globe-container">
              <NetworkGlobe />
              <div className="ip-status">
                <span className="status-dot"></span>
                <strong>{displayIP}</strong>
                <span>{t.active}</span>
              </div>
            </div>
          </div>

          <div className="hero-details">
            <form onSubmit={handleSubmit} className="search-form">
                <label htmlFor="ip-address">{t.ipLabel}</label>
                <div className="search-control">
                  <Search className="search-icon" size={20} />
                  <input
                    id="ip-address"
                    type="text"
                    value={ip}
                    onChange={(e) => setIp(e.target.value)}
                    placeholder={t.ipPlaceholder}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <button type="submit" disabled={loading || !ip.trim()}>
                    {loading ? (
                      <>
                        <span className="spinner"></span>
                        <span>{t.analyzing}</span>
                      </>
                    ) : (
                      <>
                        <span>{t.analyze}</span>
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </div>
                <p className="search-hint">{t.searchHint}</p>
            </form>

            {searchHistory.length > 0 && (
              <div className="search-history">
                <span>{t.recent}</span>
                <div>
                  {searchHistory.slice(0, 5).map((historyIP) => (
                    <button key={historyIP} onClick={() => setIp(historyIP)}>{historyIP}</button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="error-message" role="alert">
                <AlertTriangle size={19} />
                <p>{t.errors[error]}</p>
              </div>
            )}
          </div>
        </section>

        {!loading && !ipInfo && (
          <section className="feature-grid" aria-label={t.featuresAria}>
            <article className="feature-card">
              <span className="feature-icon cyan"><Shield size={21} /></span>
              <div>
                <h3>{t.featureThreatTitle}</h3>
                <p>{t.featureThreatDescription}</p>
              </div>
            </article>
            <article className="feature-card">
              <span className="feature-icon green"><Network size={21} /></span>
              <div>
                <h3>{t.featureNetworkTitle}</h3>
                <p>{t.featureNetworkDescription}</p>
              </div>
            </article>
            <article className="feature-card">
              <span className="feature-icon violet"><MapPin size={21} /></span>
              <div>
                <h3>{t.featureGeoTitle}</h3>
                <p>{t.featureGeoDescription}</p>
              </div>
            </article>
          </section>
        )}

        {(loading || ipInfo) && (
          <section className="results-section">
            <div className="results-heading">
              <div>
                <div className="eyebrow">{t.resultsEyebrow}</div>
                <h2>{loading ? t.collecting : displayIP}</h2>
              </div>
              <span className="analysis-status"><Activity size={15} />{loading ? t.inProgress : t.completed}</span>
            </div>

            <ThreatIntelCard data={threatIntel} loading={loading} t={t} />

            <div className="results-grid">
              <article className="panel result-card">
                <div className="panel-heading">
                  <span className="panel-icon cyan"><Globe size={20} /></span>
                  <h2>{t.basicInfo}</h2>
                </div>
                {loading ? <LoadingSkeleton /> : ipInfo ? (
                  <dl className="info-list">
                    <div><dt>{t.ipAddress}</dt><dd className="mono accent">{displayIP}</dd></div>
                    {ipInfo.country && <div><dt>{t.country}</dt><dd>{ipInfo.country} ({ipInfo.country_code})</dd></div>}
                    {ipInfo.city && <div><dt>{t.city}</dt><dd>{ipInfo.city}</dd></div>}
                    {ipInfo.regionName && <div><dt>{t.region}</dt><dd>{ipInfo.regionName}</dd></div>}
                    {ipInfo.zip && <div><dt>{t.postalCode}</dt><dd>{ipInfo.zip}</dd></div>}
                    {ipInfo.timezone && <div><dt>{t.timezone}</dt><dd>{ipInfo.timezone}</dd></div>}
                  </dl>
                ) : null}
              </article>

              <article className="panel result-card">
                <div className="panel-heading">
                  <span className="panel-icon green"><MapPin size={20} /></span>
                  <h2>{t.geolocation}</h2>
                </div>
                {loading ? <LoadingSkeleton /> : ipInfo && (ipInfo.lat || ipInfo.latitude) ? (
                  <div>
                    <dl className="info-list">
                      <div><dt>{t.latitude}</dt><dd className="mono">{ipInfo.lat || ipInfo.latitude}</dd></div>
                      <div><dt>{t.longitude}</dt><dd className="mono">{ipInfo.lon || ipInfo.longitude}</dd></div>
                    </dl>
                    <a
                      href={`https://www.google.com/maps?q=${ipInfo.lat || ipInfo.latitude},${ipInfo.lon || ipInfo.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      {t.viewMaps} <ExternalLink size={15} />
                    </a>
                  </div>
                ) : <p className="empty-copy">{t.infoUnavailable}</p>}
              </article>

              <article className="panel result-card">
                <div className="panel-heading">
                  <span className="panel-icon violet"><Server size={20} /></span>
                  <h2>{t.networkIsp}</h2>
                </div>
                {loading ? <LoadingSkeleton /> : ipInfo ? (
                  <div>
                    <dl className="info-list">
                      {ipInfo.isp && <div><dt>ISP</dt><dd>{ipInfo.isp}</dd></div>}
                      {ipInfo.org && <div><dt>{t.organization}</dt><dd>{ipInfo.org}</dd></div>}
                      {ipInfo.as && <div><dt>AS</dt><dd className="mono">{ipInfo.as}</dd></div>}
                      {ipInfo.asname && <div><dt>{t.asName}</dt><dd>{ipInfo.asname}</dd></div>}
                    </dl>
                    <div className="network-flags">
                      {ipInfo.mobile && <span>{t.mobile}</span>}
                      {ipInfo.proxy && <span>{t.proxy}</span>}
                      {ipInfo.hosting && <span>{t.hosting}</span>}
                    </div>
                  </div>
                ) : null}
              </article>

              {networkInfo?.asn && (
                <article className="panel result-card">
                  <div className="panel-heading">
                    <span className="panel-icon cyan"><Network size={20} /></span>
                    <h2>{t.autonomousSystem}</h2>
                  </div>
                  <dl className="info-list">
                    <div><dt>ASN</dt><dd className="mono">{networkInfo.asn.number}</dd></div>
                    <div><dt>{t.name}</dt><dd>{networkInfo.asn.name}</dd></div>
                    <div><dt>{t.country}</dt><dd>{networkInfo.asn.country}</dd></div>
                  </dl>
                </article>
              )}

              <article className="panel result-card">
                <div className="panel-heading">
                  <span className="panel-icon green"><Clock size={20} /></span>
                  <h2>{t.actions}</h2>
                </div>
                <div className="action-list">
                  <ExportMenu data={exportData} disabled={!ipInfo} t={t} />
                  {ipInfo && (
                    <a
                      href={`https://www.shodan.io/host/${displayIP}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="secondary-button"
                    >
                      <ExternalLink size={16} />{t.viewShodan}
                    </a>
                  )}
                </div>
              </article>
            </div>

            <DnsRecordsTable data={networkInfo?.dns} reverseDns={networkInfo?.reverseDns} loading={loading} t={t} />
            <WhoisInfo data={networkInfo?.whois} loading={loading} t={t} />
            <PortVisualization data={portInfo} loading={loading} t={t} />
          </section>
        )}

        <footer className="site-footer">
          <div className="footer-brand"><Database size={16} /><span>{t.publicSources}</span></div>
          <p>IP-API · AbuseIPDB · VirusTotal · IPQualityScore · AlienVault OTX · Shodan</p>
          <p className="footer-note">© {new Date().getFullYear()} {t.footerNote}</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
