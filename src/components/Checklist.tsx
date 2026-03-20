import React from 'react';
import type { ChecklistItem, StepStatus, ChecklistOverrides } from '../types';
import { ClipboardList } from 'lucide-react';

interface Props {
    items: ChecklistItem[];
    overrides: ChecklistOverrides;
    onToggle: (itemId: string, status: StepStatus) => void;
}

// Visual config per status
const STATUS_CONFIG: Record<StepStatus, { icon: string; color: string; bg: string; border: string }> = {
    done: { icon: '✓', color: '#4BD883', bg: 'rgba(75,216,131,0.07)', border: 'rgba(75,216,131,0.18)' },
    info: { icon: '·', color: '#5B9CF6', bg: 'rgba(91,156,246,0.07)', border: 'rgba(91,156,246,0.15)' },
    warning: { icon: '!', color: '#E6A817', bg: 'rgba(230,168,23,0.07)', border: 'rgba(230,168,23,0.18)' },
    critical: { icon: '✕', color: '#E8503A', bg: 'rgba(232,80,58,0.07)', border: 'rgba(232,80,58,0.15)' },
    pending: { icon: '·', color: '#555552', bg: 'rgba(85,85,82,0.06)', border: 'rgba(85,85,82,0.15)' },
};

export default function Checklist({ items, overrides, onToggle }: Props) {
    // Compute effective statuses
    const effectiveItems = items.map(item => ({
        ...item,
        effectiveStatus: (overrides[item.id] ?? item.status) as StepStatus,
    }));

    const doneCount = effectiveItems.filter(i => i.effectiveStatus === 'done').length;
    const requiredTotal = effectiveItems.filter(i => i.required).length;
    const requiredDone = effectiveItems.filter(i => i.required && i.effectiveStatus === 'done').length;
    const progress = Math.round((doneCount / items.length) * 100);

    const handleClick = (item: typeof effectiveItems[0]) => {
        // Toggle: done ↔ original status (or pending if no original non-done)
        if (item.effectiveStatus === 'done') {
            const original = item.status === 'done' ? 'pending' : item.status;
            onToggle(item.id, original);
        } else {
            onToggle(item.id, 'done');
        }
    };

    return (
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <ClipboardList size={13} color="var(--text-muted)" />
                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                        Pre-flight
                    </span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {doneCount}/{items.length}
                </span>
            </div>

            {/* Progress bar */}
            <div style={{ width: '100%', height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden', marginBottom: '14px' }}>
                <div style={{
                    width: `${progress}%`, height: '100%',
                    background: progress === 100 ? 'var(--brand)' : 'linear-gradient(90deg, var(--brand), #2CB86A)',
                    borderRadius: '999px', transition: 'width 0.35s var(--ease-out-expo)',
                }} />
            </div>

            {/* Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {effectiveItems.map(item => {
                    const cfg = STATUS_CONFIG[item.effectiveStatus];
                    const isDone = item.effectiveStatus === 'done';
                    return (
                        <button
                            key={item.id}
                            onClick={() => handleClick(item)}
                            title={isDone ? 'Click to unmark' : 'Click to mark as done'}
                            style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '9px',
                                padding: '8px 10px',
                                borderRadius: 'var(--radius-md)',
                                background: cfg.bg,
                                border: `1px solid ${cfg.border}`,
                                cursor: 'pointer',
                                textAlign: 'left',
                                width: '100%',
                                transition: 'opacity 0.12s, transform 0.1s',
                                fontFamily: 'var(--font-sans)',
                            }}
                            onMouseEnter={e => {
                                (e.currentTarget as HTMLButtonElement).style.opacity = '0.82';
                                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(0.99)';
                            }}
                            onMouseLeave={e => {
                                (e.currentTarget as HTMLButtonElement).style.opacity = '1';
                                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
                            }}
                        >
                            {/* Status icon circle */}
                            <div style={{
                                width: '16px',
                                height: '16px',
                                borderRadius: '50%',
                                background: isDone ? cfg.color : 'transparent',
                                border: `1.5px solid ${cfg.color}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                marginTop: '1px',
                                transition: 'background 0.15s, border-color 0.15s',
                                fontSize: '9px',
                                fontWeight: 700,
                                color: isDone ? '#000' : cfg.color,
                            }}>
                                {isDone ? '✓' : ''}
                            </div>

                            {/* Label */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <span style={{
                                    fontSize: '12px',
                                    color: isDone ? 'var(--text-muted)' : 'var(--text-primary)',
                                    lineHeight: '1.45',
                                    textDecoration: isDone ? 'line-through' : 'none',
                                    display: 'block',
                                }}>
                                    {item.label}
                                </span>
                                {item.required && !isDone && (
                                    <span style={{ fontSize: '10px', color: 'var(--status-error)', fontWeight: 500, marginTop: '2px', display: 'block' }}>
                                        Required
                                    </span>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Summary */}
            {requiredTotal > 0 && (
                <div style={{
                    marginTop: '12px',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    background: requiredDone === requiredTotal ? 'rgba(75,216,131,0.06)' : 'rgba(230,168,23,0.06)',
                    border: `1px solid ${requiredDone === requiredTotal ? 'rgba(75,216,131,0.15)' : 'rgba(230,168,23,0.15)'}`,
                    fontSize: '11.5px',
                    color: requiredDone === requiredTotal ? 'var(--brand)' : '#E6A817',
                }}>
                    {requiredDone === requiredTotal
                        ? `✓ All ${requiredTotal} required items complete`
                        : `${requiredTotal - requiredDone} required item${requiredTotal - requiredDone > 1 ? 's' : ''} remaining`}
                </div>
            )}
        </div>
    );
}
