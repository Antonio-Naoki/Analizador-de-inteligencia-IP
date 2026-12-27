import { useState } from 'react';
import { Download, FileJson, FileText, FileDown, FileSpreadsheet } from 'lucide-react';
import { exportToJSON, exportToCSV, exportToPDF, exportToMarkdown } from '../utils/exportHelpers';
import type { ExportData } from '../utils/exportHelpers';
import type { Translations } from '../i18n';

interface ExportMenuProps {
    data: ExportData;
    disabled?: boolean;
    t: Translations;
}

export function ExportMenu({ data, disabled, t }: ExportMenuProps) {
    const [isOpen, setIsOpen] = useState(false);

    const handleExport = (format: 'json' | 'csv' | 'pdf' | 'markdown') => {
        switch (format) {
            case 'json':
                exportToJSON(data);
                break;
            case 'csv':
                exportToCSV(data);
                break;
            case 'pdf':
                exportToPDF(data);
                break;
            case 'markdown':
                exportToMarkdown(data);
                break;
        }
        setIsOpen(false);
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                disabled={disabled}
                className="export-button"
                aria-expanded={isOpen}
                aria-haspopup="menu"
            >
                <Download className="h-4 w-4" />
                <span>{t.export.report}</span>
            </button>

            {isOpen && !disabled && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    ></div>

                    <div className="export-menu" role="menu">
                        <button
                            onClick={() => handleExport('json')}
                            className="w-full px-4 py-3 hover:bg-[var(--hover)] transition-colors flex items-center space-x-3 text-left"
                            role="menuitem"
                        >
                            <FileJson className="h-5 w-5 text-blue-400" />
                            <div>
                                <div className="font-medium">JSON</div>
                                <div className="text-xs text-[var(--muted)]">{t.export.machineReadable}</div>
                            </div>
                        </button>

                        <button
                            onClick={() => handleExport('csv')}
                            className="w-full px-4 py-3 hover:bg-[var(--hover)] transition-colors flex items-center space-x-3 text-left border-t border-[var(--border)]"
                            role="menuitem"
                        >
                            <FileSpreadsheet className="h-5 w-5 text-green-400" />
                            <div>
                                <div className="font-medium">CSV</div>
                                <div className="text-xs text-[var(--muted)]">{t.export.spreadsheet}</div>
                            </div>
                        </button>

                        <button
                            onClick={() => handleExport('pdf')}
                            className="w-full px-4 py-3 hover:bg-[var(--hover)] transition-colors flex items-center space-x-3 text-left border-t border-[var(--border)]"
                            role="menuitem"
                        >
                            <FileDown className="h-5 w-5 text-red-400" />
                            <div>
                                <div className="font-medium">PDF</div>
                                <div className="text-xs text-[var(--muted)]">{t.export.professional}</div>
                            </div>
                        </button>

                        <button
                            onClick={() => handleExport('markdown')}
                            className="w-full px-4 py-3 hover:bg-[var(--hover)] transition-colors flex items-center space-x-3 text-left border-t border-[var(--border)]"
                            role="menuitem"
                        >
                            <FileText className="h-5 w-5 text-purple-400" />
                            <div>
                                <div className="font-medium">Markdown</div>
                                <div className="text-xs text-[var(--muted)]">{t.export.documentation}</div>
                            </div>
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
