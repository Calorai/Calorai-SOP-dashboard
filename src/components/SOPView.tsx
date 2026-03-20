import React, { useState } from 'react';
import type { SOP, SOPStep, Member, Activity } from '../types';
import StatusBadge from './StatusBadge';
import Checklist from './Checklist';
import ActivityFeed from './ActivityFeed';
import {
    ChevronDown,
    ChevronRight,
    Copy,
    Check,
    Clock,
    GitBranch,
    User,
} from 'lucide-react';

interface Props {
    sop: SOP;
    members: Member[];
    activities: Activity[];
}

function CodeBlock({ code }: { code: string }) {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        });
    };
    return (
        <div
            style={{
                position: 'relative',
                marginTop: '12px',
                background: '#0D0D0D',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderBottom: '1px solid var(--border-subtle)',
                    background: '#111',
                }}
            >
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>code</span>
                <button
                    onClick={handleCopy}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: copied ? 'var(--brand)' : 'var(--text-muted)',
                        fontSize: '11px',
                        padding: '2px 4px',
                        borderRadius: '4px',
                        transition: 'color 0.15s',
                    }}
                >
                    {copied ? <Check size={11} /> : <Copy size={11} />}
                    {copied ? 'Copied' : 'Copy'}
                </button>
            </div>
            <pre
                style={{
                    padding: '14px 16px',
                    fontSize: '12px',
                    lineHeight: '1.7',
                    color: '#C0C0BC',
                    fontFamily: 'var(--font-mono)',
                    overflowX: 'auto',
                    margin: 0,
                    whiteSpace: 'pre',
                }}
            >
                {code}
            </pre>
        </div>
    );
}

function StepCard({ step }: { step: SOPStep }) {
    const [expanded, setExpanded] = useState(true);

    return (
        <div
            style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                transition: 'border-color 0.15s',
            }}
            onMouseEnter={e => ((e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-default)')}
            onMouseLeave={e => ((e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-subtle)')}
        >
            <button
                onClick={() => setExpanded(e => !e)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '14px 16px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                }}
            >
                <div
                    style={{
                        transition: 'transform 0.2s var(--ease-out-quart)',
                        transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                        color: 'var(--text-muted)',
                        flexShrink: 0,
                    }}
                >
                    <ChevronRight size={14} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 500, color: 'var(--text-primary)' }} className="truncate">
                        {step.title}
                    </div>
                    {!expanded && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }} className="truncate">
                            {step.description}
                        </div>
                    )}
                </div>
                <StatusBadge status={step.status} />
            </button>

            {expanded && (
                <div style={{ padding: '0 16px 16px 40px' }}>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: step.substeps || step.code ? '12px' : 0 }}>
                        {step.description}
                    </p>

                    {step.substeps && (
                        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: step.code ? '12px' : 0 }}>
                            {step.substeps.map((sub, i) => (
                                <li
                                    key={i}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '8px',
                                        fontSize: '12.5px',
                                        color: 'var(--text-secondary)',
                                        lineHeight: '1.5',
                                    }}
                                >
                                    <span style={{ color: 'var(--brand)', flexShrink: 0, marginTop: '1px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>→</span>
                                    <span>{sub}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {step.code && <CodeBlock code={step.code} />}

                    {step.tags && step.tags.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '12px' }}>
                            {step.tags.map(tag => (
                                <span
                                    key={tag}
                                    style={{
                                        fontSize: '10px',
                                        padding: '2px 7px',
                                        borderRadius: '999px',
                                        background: 'rgba(255,255,255,0.04)',
                                        color: 'var(--text-muted)',
                                        border: '1px solid var(--border-subtle)',
                                        fontFamily: 'var(--font-mono)',
                                    }}
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function SectionBlock({ section }: { section: SOP['sections'][0] }) {
    const doneCount = section.steps.filter(s => s.status === 'done').length;
    const progress = Math.round((doneCount / section.steps.length) * 100);

    return (
        <div style={{ marginBottom: '32px' }}>
            {/* Section header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <span style={{ fontSize: '18px' }}>{section.icon}</span>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{section.title}</h3>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {doneCount}/{section.steps.length}
                </span>
                {/* Mini progress */}
                <div style={{ width: '40px', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${progress}%`, height: '100%', background: 'var(--brand)', borderRadius: '999px', transition: 'width 0.4s var(--ease-out-quart)' }} />
                </div>
            </div>

            {/* Steps */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {section.steps.map(step => (
                    <StepCard key={step.id} step={step} />
                ))}
            </div>
        </div>
    );
}

export default function SOPView({ sop, members, activities }: Props) {
    const totalSteps = sop.sections.reduce((acc, s) => acc + s.steps.length, 0);
    const doneSteps = sop.sections.reduce((acc, s) => acc + s.steps.filter(st => st.status === 'done').length, 0);
    const overallProgress = Math.round((doneSteps / totalSteps) * 100);

    const statusColors: Record<string, string> = {
        active: 'var(--brand)',
        draft: 'var(--text-muted)',
        review: '#E6A817',
        archived: 'var(--text-muted)',
    };

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            {/* Main content */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '32px 36px' }}>
                {/* Page header */}
                <div style={{ marginBottom: '28px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
                            {sop.title}
                        </h1>
                        <span
                            style={{
                                fontSize: '10px',
                                fontWeight: 600,
                                padding: '3px 8px',
                                borderRadius: '999px',
                                background: sop.status === 'active' ? 'rgba(75,216,131,0.12)' : 'rgba(255,255,255,0.06)',
                                color: statusColors[sop.status],
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                            }}
                        >
                            {sop.status}
                        </span>
                    </div>
                    <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.5', maxWidth: '560px' }}>
                        {sop.description}
                    </p>

                    {/* Meta row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '14px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '12px' }}>
                            <GitBranch size={12} />
                            <span className="font-mono">{sop.version}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '12px' }}>
                            <Clock size={12} />
                            <span>Updated {sop.lastUpdated}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '12px' }}>
                            <User size={12} />
                            <span>{sop.owner}</span>
                        </div>

                        {/* Progress pill */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{doneSteps}/{totalSteps} steps done</span>
                            <div style={{ width: '100px', height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                                <div
                                    style={{
                                        width: `${overallProgress}%`,
                                        height: '100%',
                                        background: overallProgress === 100 ? 'var(--brand)' : 'linear-gradient(90deg, var(--brand), #2CB86A)',
                                        borderRadius: '999px',
                                        transition: 'width 0.5s var(--ease-out-expo)',
                                    }}
                                />
                            </div>
                            <span style={{ fontSize: '11px', color: overallProgress === 100 ? 'var(--brand)' : 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                                {overallProgress}%
                            </span>
                        </div>
                    </div>
                </div>

                {/* Sections */}
                {sop.sections.map(section => (
                    <SectionBlock key={section.id} section={section} />
                ))}
            </div>

            {/* Right panel — Checklist + Activity */}
            <div
                style={{
                    width: '280px',
                    flexShrink: 0,
                    height: '100vh',
                    overflowY: 'auto',
                    borderLeft: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <Checklist items={sop.checklist} sopTitle={sop.title} />
                <ActivityFeed activities={activities} members={members} />
            </div>
        </div>
    );
}
