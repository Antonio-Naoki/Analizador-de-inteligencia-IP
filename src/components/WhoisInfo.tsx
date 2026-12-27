import { FileText, Calendar, User, MapPin } from 'lucide-react';
import type { Translations } from '../i18n';

interface WhoisInfoProps {
    data: any;
    loading: boolean;
    t: Translations;
}

export function WhoisInfo({ data, loading, t }: WhoisInfoProps) {
    if (loading) {
        return (
            <div className="panel p-5 sm:p-6">
                <div className="flex items-center space-x-2 mb-4">
                    <FileText className="h-5 w-5 text-yellow-400" />
                    <h2 className="text-xl font-semibold">{t.whois.title}</h2>
                </div>
                <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-[var(--data-panel)] rounded w-3/4"></div>
                    <div className="h-4 bg-[var(--data-panel)] rounded w-1/2"></div>
                </div>
            </div>
        );
    }

    if (!data) {
        return null;
    }

    const extractField = (field: string): string => {
        if (!data || typeof data !== 'object') return 'N/A';

        const value = data[field] || data[field.toLowerCase()] || data[field.toUpperCase()];
        if (Array.isArray(value)) return value.join(', ');
        return value || 'N/A';
    };

    return (
        <div className="panel p-5 sm:p-6">
            <div className="flex items-center space-x-2 mb-4">
                <FileText className="h-5 w-5 text-yellow-400" />
                <h2 className="text-xl font-semibold">{t.whois.title}</h2>
            </div>

            <div className="space-y-4">
                <div className="data-panel p-4">
                    <h3 className="font-semibold mb-3 flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-blue-400" />
                        <span>{t.whois.networkDetails}</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div>
                            <span className="text-[var(--muted)]">{t.whois.networkName}:</span>
                            <div className="font-mono mt-1">{extractField('netname') || extractField('OrgName')}</div>
                        </div>
                        <div>
                            <span className="text-[var(--muted)]">{t.whois.networkRange}:</span>
                            <div className="font-mono mt-1">{extractField('inetnum') || extractField('NetRange')}</div>
                        </div>
                        <div>
                            <span className="text-[var(--muted)]">CIDR:</span>
                            <div className="font-mono mt-1">{extractField('cidr') || extractField('CIDR')}</div>
                        </div>
                        <div>
                            <span className="text-[var(--muted)]">{t.country}:</span>
                            <div className="font-mono mt-1">{extractField('country') || extractField('Country')}</div>
                        </div>
                    </div>
                </div>

                <div className="data-panel p-4">
                    <h3 className="font-semibold mb-3 flex items-center space-x-2">
                        <User className="h-4 w-4 text-green-400" />
                        <span>{t.whois.organization}</span>
                    </h3>
                    <div className="space-y-2 text-sm">
                        <div>
                            <span className="text-[var(--muted)]">{t.whois.organization}:</span>
                            <div className="mt-1">{extractField('org') || extractField('organization') || extractField('OrgName')}</div>
                        </div>
                        {(data.address || data.Address) && (
                            <div>
                                <span className="text-[var(--muted)]">{t.whois.address}:</span>
                                <div className="mt-1">{extractField('address') || extractField('Address')}</div>
                            </div>
                        )}
                        {(data.email || data.OrgAbuseEmail || data.OrgTechEmail) && (
                            <div>
                                <span className="text-[var(--muted)]">{t.whois.contactEmail}:</span>
                                <div className="mt-1 font-mono text-blue-400">
                                    {extractField('email') || extractField('OrgAbuseEmail') || extractField('OrgTechEmail')}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {(data.created || data.RegDate || data.changed || data.Updated) && (
                    <div className="data-panel p-4">
                        <h3 className="font-semibold mb-3 flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-purple-400" />
                            <span>{t.whois.registrationDates}</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            {(data.created || data.RegDate) && (
                                <div>
                                    <span className="text-[var(--muted)]">{t.whois.created}:</span>
                                    <div className="mt-1">{extractField('created') || extractField('RegDate')}</div>
                                </div>
                            )}
                            {(data.changed || data.Updated) && (
                                <div>
                                    <span className="text-[var(--muted)]">{t.whois.updated}:</span>
                                    <div className="mt-1">{extractField('changed') || extractField('Updated')}</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <details className="data-panel p-4">
                    <summary className="font-semibold cursor-pointer hover:text-blue-400 transition-colors">
                        {t.whois.viewRaw}
                    </summary>
                    <pre className="mt-3 text-xs font-mono bg-[var(--panel-deep)] p-3 rounded overflow-x-auto max-h-60 overflow-y-auto">
                        {JSON.stringify(data, null, 2)}
                    </pre>
                </details>
            </div>
        </div>
    );
}
