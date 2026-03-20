import React, { useState } from 'react';
import type { ChecklistItem as ChecklistItemType } from '../types';
import { CheckSquare, Square, AlertTriangle, XCircle, Info, ClipboardList } from 'lucide-react';

interface Props {
    items: ChecklistItemType[];
    sopTitle: string;
}

function ItemIcon({ status }: { status: ChecklistItemType['status'] }) {
    if (status === 'done') return <CheckSquare size={14} color="var(--brand)" strokeWidth={2.5} />;
    if (status === 'critical') return <XCircle size={14} color="var(--status-error)" />;
    if (status === 'warning') return <AlertTriangle size={14} color="var(--status-warn)" />;
    if (status === 'info') return <Info size={14} color="var(--status-info)" />;
    return <Square size={14} color="var(--text-muted)" />;
}

export default function Checklist({ items, sopTitle }: Props) {
    const doneCount = items.filter(i => i.status === 'done').length;
    const requiredCount = items.filter(i => i.required).length;
    const requiredDone = items.filter(i => i.required && i.status === 'done').length;
    const progress = Math.round((doneCount / items.length) * 100);

    return (
        <div
            style={{
                padding: '20px 16px',
                borderBottom: '1px solid var(--border-subtle)',
            }}
        >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <ClipboardList size={13} color="var(--text-muted)" />
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Pre-flight
                    </span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {doneCount}/{items.length}
                </span>
            </div>

            {/* Progress bar */}
            <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden', marginBottom: '14px' }}>
                <div
                    style={{
                        width: `${progress}%`,
                        height: '100%',
                        background: progress === 100 ? 'var(--brand)' : 'linear-gradient(90deg, var(--brand), #2CB86A)',
                        borderRadius: '999px',
                        transition: 'width 0.4s var(--ease-out-expo)',
                    }}
                />
            </div>

            {/* Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {items.map(item => (
                    <div
                        key={item.id}
                        style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '8px',
                            padding: '8px 10px',
                            borderRadius: 'var(--radius-md)',
                            background: item.status === 'done' ? 'rgba(75,216,131,0.04)' :
                                item.status === 'critical' ? 'rgba(232,80,58,0.04)' :
                                    item.status === 'warning' ? 'rgba(230,168,23,0.04)' :
                                        'rgba(255,255,255,0.02)',
                            border: '1px solid',
                            borderColor: item.status === 'done' ? 'rgba(75,216,131,0.10)' :
                                item.status === 'critical' ? 'rgba(232,80,58,0.12)' :
                                    item.status === 'warning' ? 'rgba(230,168,23,0.10)' :
                                        'var(--border-subtle)',
                        }}
                    >
                        <div style={{ flexShrink: 0, marginTop: '1px' }}>
                            <ItemIcon status={item.status} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <span
                                style={{
                                    fontSize: '12px',
                                    color: item.status === 'done' ? 'var(--text-secondary)' : 'var(--text-primary)',
                                    lineHeight: '1.45',
                                    textDecoration: item.status === 'done' ? 'line-through' : 'none',
                                    opacity: item.status === 'done' ? 0.7 : 1,
                                }}
                            >
                                {item.label}
                            </span>
                            {item.required && item.status !== 'done' && (
                                <div style={{ fontSize: '10px', color: 'var(--status-error)', marginTop: '2px', fontWeight: 500 }}>
                                    Required
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Summary */}
            {requiredCount > 0 && (
                <div
                    style={{
                        marginTop: '12px',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-md)',
                        background: requiredDone === requiredCount ? 'rgba(75,216,131,0.06)' : 'rgba(230,168,23,0.06)',
                        border: `1px solid ${requiredDone === requiredCount ? 'rgba(75,216,131,0.15)' : 'rgba(230,168,23,0.15)'}`,
                        fontSize: '11.5px',
                        color: requiredDone === requiredCount ? 'var(--brand)' : '#E6A817',
                    }}
                >
                    {requiredDone === requiredCount
                        ? `✓ All ${requiredCount} required items complete`
                        : `⚠ ${requiredCount - requiredDone} required item${requiredCount - requiredDone > 1 ? 's' : ''} remaining`}
                </div>
            )}
        </div>
    );
}
