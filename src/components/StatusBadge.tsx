import React from 'react';
import type { StepStatus } from '../types';

interface Props {
    status: StepStatus;
    label?: string;
    size?: 'sm' | 'md';
}

const CONFIG: Record<StepStatus, { label: string; color: string; bg: string; dot: string; border: string }> = {
    done: {
        label: 'Done',
        color: '#4BD883',
        bg: 'rgba(75,216,131,0.08)',
        dot: '#4BD883',
        border: 'rgba(75,216,131,0.2)'
    },
    info: {
        label: 'Info',
        color: '#5B9CF6',
        bg: 'rgba(91,156,246,0.08)',
        dot: '#5B9CF6',
        border: 'rgba(91,156,246,0.2)'
    },
    warning: {
        label: 'Review',
        color: '#FAC850',
        bg: 'rgba(250,200,80,0.08)',
        dot: '#FAC850',
        border: 'rgba(250,200,80,0.2)'
    },
    critical: {
        label: 'Critical',
        color: '#E8503A',
        bg: 'rgba(232,80,58,0.08)',
        dot: '#E8503A',
        border: 'rgba(232,80,58,0.2)'
    },
    pending: {
        label: 'Pending',
        color: 'var(--text-muted)',
        bg: 'rgba(255,255,255,0.04)',
        dot: 'rgba(255,255,255,0.3)',
        border: 'rgba(255,255,255,0.1)'
    },
};

export default function StatusBadge({ status, label, size = 'sm' }: Props) {
    const cfg = CONFIG[status];
    const text = label || cfg.label;

    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: size === 'sm' ? '6px' : '7px',
                padding: size === 'sm' ? '2px 9px 2px 7px' : '4px 12px 4px 8px',
                borderRadius: '999px',
                background: cfg.bg,
                border: `1px solid ${cfg.border}`,
                fontSize: size === 'sm' ? '10.5px' : '11.5px',
                fontWeight: 600,
                color: cfg.color,
                letterSpacing: '0.02em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.2s var(--ease-out-quint)',
            }}
        >
            <span
                style={{
                    width: size === 'sm' ? '5px' : '6px',
                    height: size === 'sm' ? '5px' : '6px',
                    borderRadius: '50%',
                    background: cfg.dot,
                    flexShrink: 0,
                    boxShadow: status !== 'pending' ? `0 0 6px ${cfg.dot}66` : 'none',
                }}
            />
            {text}
        </span>
    );
}
