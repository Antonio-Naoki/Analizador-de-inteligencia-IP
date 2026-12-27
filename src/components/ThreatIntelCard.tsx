import { Shield, AlertTriangle, CheckCircle, TrendingUp, Database } from 'lucide-react';
import type { Translations } from '../i18n';

interface ThreatIntelCardProps {
    data: {
        aggregatedScore: number;
        threatLevel: string;
        isMalicious: boolean;
        detections: string[];
        abuseipdb?: any;
        virustotal?: any;
        ipqualityscore?: any;
        alienvault?: any;
    } | null;
    loading: boolean;
    t: Translations;
}

export function ThreatIntelCard({ data, loading, t }: ThreatIntelCardProps) {
    if (loading) {
        return (
            <div className="panel p-5 sm:p-6">
                <div className="flex items-center space-x-2 mb-4">
                    <Shield className="h-5 w-5 text-red-400" />
                    <h2 className="text-xl font-semibold">{t.threat.title}</h2>
                </div>
                <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-[var(--data-panel)] rounded w-3/4"></div>
                    <div className="h-4 bg-[var(--data-panel)] rounded w-1/2"></div>
                    <div className="h-4 bg-[var(--data-panel)] rounded w-2/3"></div>
                </div>
            </div>
        );
    }

    if (!data) {
        return null;
    }

    const getThreatColor = (level: string) => {
        switch (level) {
            case 'critical': return 'bg-red-900 text-red-200 border-red-700';
            case 'high': return 'bg-orange-900 text-orange-200 border-orange-700';
            case 'medium': return 'bg-yellow-900 text-yellow-200 border-yellow-700';
            case 'low': return 'bg-blue-900 text-blue-200 border-blue-700';
            default: return 'bg-green-900 text-green-200 border-green-700';
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-red-400';
        if (score >= 60) return 'text-orange-400';
        if (score >= 40) return 'text-yellow-400';
        if (score >= 20) return 'text-blue-400';
        return 'text-green-400';
    };

    const threatLevel = t.threat.levels[data.threatLevel as keyof Translations['threat']['levels']] || data.threatLevel;

    return (
        <div className="panel p-5 sm:p-6 col-span-full">
            <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center space-x-2">
                    <Shield className="h-6 w-6 text-[var(--cyan)]" />
                    <h2 className="text-xl sm:text-2xl font-semibold">{t.threat.title}</h2>
                </div>
                <div className={`px-4 py-2 rounded-lg border-2 ${getThreatColor(data.threatLevel)}`}>
                    <span className="font-bold uppercase">{threatLevel}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="data-panel p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[var(--muted)] text-sm">{t.threat.aggregatedScore}</span>
                        <TrendingUp className="h-5 w-5 text-[var(--muted)]" />
                    </div>
                    <div className={`text-4xl font-bold ${getScoreColor(data.aggregatedScore)}`}>
                        {data.aggregatedScore}/100
                    </div>
                    <div className="w-full bg-[var(--hover)] rounded-full h-2 mt-3">
                        <div
                            className={`h-2 rounded-full transition-all ${data.aggregatedScore >= 80 ? 'bg-red-500' :
                                    data.aggregatedScore >= 60 ? 'bg-orange-500' :
                                        data.aggregatedScore >= 40 ? 'bg-yellow-500' :
                                            data.aggregatedScore >= 20 ? 'bg-blue-500' : 'bg-green-500'
                                }`}
                            style={{ width: `${data.aggregatedScore}%` }}
                        ></div>
                    </div>
                </div>

                <div className="data-panel p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[var(--muted)] text-sm">{t.threat.status}</span>
                        {data.isMalicious ? (
                            <AlertTriangle className="h-5 w-5 text-red-400" />
                        ) : (
                            <CheckCircle className="h-5 w-5 text-green-400" />
                        )}
                    </div>
                    <div className={`text-2xl font-bold ${data.isMalicious ? 'text-red-400' : 'text-green-400'}`}>
                        {data.isMalicious ? t.threat.malicious : t.threat.clean}
                    </div>
                    <p className="text-sm text-[var(--muted)] mt-2">
                        {data.isMalicious ? t.threat.maliciousDescription : t.threat.cleanDescription}
                    </p>
                </div>

                <div className="data-panel p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[var(--muted)] text-sm">{t.threat.dataSources}</span>
                        <Database className="h-5 w-5 text-[var(--muted)]" />
                    </div>
                    <div className="space-y-1">
                        {data.abuseipdb && (
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span className="text-sm">AbuseIPDB</span>
                            </div>
                        )}
                        {data.virustotal && (
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span className="text-sm">VirusTotal</span>
                            </div>
                        )}
                        {data.ipqualityscore && (
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span className="text-sm">IPQualityScore</span>
                            </div>
                        )}
                        {data.alienvault && (
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span className="text-sm">AlienVault OTX</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {data.detections && data.detections.length > 0 && (
                <div className="data-panel p-4">
                    <h3 className="font-semibold mb-3 flex items-center space-x-2">
                        <AlertTriangle className="h-5 w-5 text-orange-400" />
                        <span>{t.threat.detections} ({data.detections.length})</span>
                    </h3>
                    <ul className="space-y-2">
                        {data.detections.map((detection, idx) => (
                            <li key={idx} className="flex items-start space-x-2 text-sm">
                                <span className="text-orange-400 mt-1">•</span>
                                <span className="text-[var(--text)]">{detection}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {data.abuseipdb && (
                    <div className="data-panel p-4">
                        <h3 className="font-semibold mb-2 text-blue-400">{t.threat.abuseDetails}</h3>
                        <div className="space-y-1 text-sm">
                            <div><span className="text-[var(--muted)]">{t.threat.abuseScore}:</span> <span className="font-mono">{data.abuseipdb.abuseConfidenceScore}%</span></div>
                            <div><span className="text-[var(--muted)]">{t.threat.reports}:</span> <span className="font-mono">{data.abuseipdb.totalReports || 0}</span></div>
                            <div><span className="text-[var(--muted)]">{t.country}:</span> <span>{data.abuseipdb.countryCode || 'N/A'}</span></div>
                        </div>
                    </div>
                )}

                {data.virustotal && (
                    <div className="data-panel p-4">
                        <h3 className="font-semibold mb-2 text-purple-400">{t.threat.virusDetails}</h3>
                        <div className="space-y-1 text-sm">
                            <div><span className="text-[var(--muted)]">{t.threat.maliciousLabel}:</span> <span className="font-mono text-red-400">{data.virustotal.last_analysis_stats?.malicious || 0}</span></div>
                            <div><span className="text-[var(--muted)]">{t.threat.suspicious}:</span> <span className="font-mono text-yellow-400">{data.virustotal.last_analysis_stats?.suspicious || 0}</span></div>
                            <div><span className="text-[var(--muted)]">{t.threat.harmless}:</span> <span className="font-mono text-green-400">{data.virustotal.last_analysis_stats?.harmless || 0}</span></div>
                        </div>
                    </div>
                )}

                {data.ipqualityscore && (
                    <div className="data-panel p-4">
                        <h3 className="font-semibold mb-2 text-green-400">{t.threat.qualityDetails}</h3>
                        <div className="space-y-1 text-sm">
                            <div><span className="text-[var(--muted)]">{t.threat.fraudScore}:</span> <span className="font-mono">{data.ipqualityscore.fraud_score}%</span></div>
                            <div><span className="text-[var(--muted)]">VPN:</span> <span>{data.ipqualityscore.vpn ? t.common.yes : t.common.no}</span></div>
                            <div><span className="text-[var(--muted)]">Tor:</span> <span>{data.ipqualityscore.tor ? t.common.yes : t.common.no}</span></div>
                            <div><span className="text-[var(--muted)]">Proxy:</span> <span>{data.ipqualityscore.proxy ? t.common.yes : t.common.no}</span></div>
                        </div>
                    </div>
                )}

                {data.alienvault && (
                    <div className="data-panel p-4">
                        <h3 className="font-semibold mb-2 text-orange-400">{t.threat.alienDetails}</h3>
                        <div className="space-y-1 text-sm">
                            <div><span className="text-[var(--muted)]">{t.threat.pulses}:</span> <span className="font-mono">{data.alienvault.pulse_info?.count || 0}</span></div>
                            <div><span className="text-[var(--muted)]">{t.threat.references}:</span> <span className="font-mono">{data.alienvault.pulse_info?.references?.length || 0}</span></div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
