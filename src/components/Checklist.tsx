import type { ChecklistItem, StepStatus, ChecklistOverrides } from '../types';
import { ClipboardList } from 'lucide-react';

interface Props {
    items: ChecklistItem[];
    overrides: ChecklistOverrides;
    onToggle: (itemId: string, status: StepStatus) => void;
}

// Visual config per status
const STATUS_CONFIG: Record<StepStatus, { icon: string; color: string; bg: string; border: string }> = {
    done: { icon: '✓', color: '#4BD883', bg: 'rgba(75,216,131,0.08)', border: 'rgba(75,216,131,0.2)' },
    info: { icon: '·', color: '#5B9CF6', bg: 'rgba(91,156,246,0.08)', border: 'rgba(91,156,246,0.2)' },
    warning: { icon: '!', color: '#FAC850', bg: 'rgba(250,200,80,0.08)', border: 'rgba(250,200,80,0.2)' },
    critical: { icon: '✕', color: '#E8503A', bg: 'rgba(232,80,58,0.08)', border: 'rgba(232,80,58,0.2)' },
    pending: { icon: '·', color: 'var(--text-muted)', bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.1)' },
};

export default function Checklist({ items, overrides, onToggle }: Props) {
    // Compute effective statuses
    const effectiveItems = items.map(item => ({
        ...item,
        effectiveStatus: (overrides[item.id] ?? item.status) as StepStatus,
    }));

    const doneCount = effectiveItems.filter(i => i.effectiveStatus === 'done').length;
    const progress = Math.round((doneCount / items.length) * 100);

    const handleClick = (item: typeof effectiveItems[0]) => {
        // Toggle: done ↔ original status
        if (item.effectiveStatus === 'done') {
            const original = item.status === 'done' ? 'pending' : item.status;
            onToggle(item.id, original);
        } else {
            onToggle(item.id, 'done');
        }
    };

    return (
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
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

            <div style={{ width: '100%', height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden', marginBottom: '14px' }}>
                <div style={{
                    width: `${progress}%`, height: '100%',
                    background: progress === 100 ? 'var(--brand)' : 'linear-gradient(90deg, var(--brand), #2CB86A)',
                    borderRadius: '999px', transition: 'width 0.35s var(--ease-out-expo)',
                }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {effectiveItems.map(item => {
                    const cfg = STATUS_CONFIG[item.effectiveStatus];
                    const isDone = item.effectiveStatus === 'done';
                    return (
                        <button
                            key={item.id}
                            onClick={() => handleClick(item)}
                            style={{
                                display: 'flex', alignItems: 'flex-start', gap: '10px',
                                padding: '8px 12px', borderRadius: 'var(--radius-md)',
                                background: cfg.bg, border: `1px solid ${cfg.border}`,
                                cursor: 'pointer', textAlign: 'left', width: '100%',
                                transition: 'all 0.15s var(--ease-out-quint)',
                                fontFamily: 'var(--font-sans)',
                            }}
                            onMouseEnter={e => {
                                (e.currentTarget as HTMLButtonElement).style.background = isDone ? cfg.bg : 'rgba(255,255,255,0.05)';
                                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={e => {
                                (e.currentTarget as HTMLButtonElement).style.background = cfg.bg;
                                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
                            }}
                        >
                            <div style={{
                                width: '16px', height: '16px', borderRadius: '50%',
                                background: isDone ? cfg.color : 'transparent',
                                border: `1.5px solid ${isDone ? cfg.color : 'rgba(255,255,255,0.2)'}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0, marginTop: '1px', transition: 'all 0.15s',
                                fontSize: '9px', fontWeight: 800, color: '#000',
                            }}>
                                {isDone && '✓'}
                            </div>

                            <div style={{ flex: 1, minWidth: 0 }}>
                                <span style={{
                                    fontSize: '12px', color: isDone ? 'var(--text-muted)' : 'var(--text-primary)',
                                    lineHeight: '1.45', textDecoration: isDone ? 'line-through' : 'none',
                                    display: 'block', fontWeight: isDone ? 400 : 500,
                                }}>
                                    {item.label}
                                </span>
                                {item.required && !isDone && (
                                    <span style={{ fontSize: '9px', color: '#E8503A', fontWeight: 600, marginTop: '2px', display: 'block', textTransform: 'uppercase' }}>
                                        Required
                                    </span>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
