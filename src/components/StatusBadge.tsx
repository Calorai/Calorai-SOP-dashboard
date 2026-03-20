import React from 'react';
import type { StepStatus } from '../types';

interface Props {
    status: StepStatus;
    label?: string;
    size?: 'sm' | 'md';
}

const CONFIG: Record<StepStatus, { label: string; color: string; bg: string; dot: string }> = {
    done: { label: 'Done', color: '#4BD883', bg: 'rgba(75,216,131,0.10)', dot: '#4BD883' },
    info: { label: 'Info', color: '#5B9CF6', bg: 'rgba(91,156,246,0.10)', dot: '#5B9CF6' },
    warning: { label: 'Review', color: '#E6A817', bg: 'rgba(230,168,23,0.10)', dot: '#E6A817' },
    critical: { label: 'Critical', color: '#E8503A', bg: 'rgba(232,80,58,0.10)', dot: '#E8503A' },
    pending: { label: 'Pending', color: '#555552', bg: 'rgba(85,85,82,0.15)', dot: '#555552' },
};

export default function StatusBadge({ status, label, size = 'sm' }: Props) {
    const cfg = CONFIG[status];
    const text = label || cfg.label;
    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: size === 'sm' ? '4px' : '5px',
                padding: size === 'sm' ? '2px 8px 2px 6px' : '3px 10px 3px 7px',
                borderRadius: '999px',
                background: cfg.bg,
                fontSize: size === 'sm' ? '11px' : '12px',
                fontWeight: 500,
                color: cfg.color,
                letterSpacing: '0.01em',
                whiteSpace: 'nowrap',
                flexShrink: 0,
            }}
        >
            <span
                style={{
                    width: size === 'sm' ? '5px' : '6px',
                    height: size === 'sm' ? '5px' : '6px',
                    borderRadius: '50%',
                    background: cfg.dot,
                    flexShrink: 0,
                }}
            />
            {text}
        </span>
    );
}
