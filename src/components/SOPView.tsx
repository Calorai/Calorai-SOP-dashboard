import { useState } from 'react';
import type { SOP, SOPStep, StepStatus, StepStatusOverrides, ChecklistOverrides } from '../types';
import StatusBadge from './StatusBadge';
import Checklist from './Checklist';
import { ChevronRight, Clock, GitBranch, User, Trash2, Pencil, Info } from 'lucide-react';

// Cycle order for step status when user clicks
const STATUS_CYCLE: StepStatus[] = ['pending', 'info', 'warning', 'done'];

function nextStatus(current: StepStatus): StepStatus {
    const idx = STATUS_CYCLE.indexOf(current);
    if (idx === -1) return 'done';
    return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
}

interface StepCardProps {
    step: SOPStep;
    effectiveStatus: StepStatus;
    onStatusChange: (status: StepStatus) => void;
}

function StepCard({ step, effectiveStatus, onStatusChange }: StepCardProps) {
    const [expanded, setExpanded] = useState(true);
    const [hoveringStatus, setHoveringStatus] = useState(false);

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
            {/* Header row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 16px', cursor: 'default' }}>
                {/* Expand toggle */}
                <button
                    onClick={() => setExpanded(e => !e)}
                    style={{
                        background: 'none', border: 'none', cursor: 'pointer', padding: '2px',
                        color: 'var(--text-muted)', flexShrink: 0, display: 'flex', alignItems: 'center',
                    }}
                    aria-label={expanded ? 'Collapse' : 'Expand'}
                >
                    <div style={{
                        transition: 'transform 0.2s var(--ease-out-quart)',
                        transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                    }}>
                        <ChevronRight size={14} />
                    </div>
                </button>

                {/* Title */}
                <button
                    onClick={() => setExpanded(e => !e)}
                    style={{
                        flex: 1, textAlign: 'left', background: 'none', border: 'none',
                        cursor: 'pointer', padding: 0, minWidth: 0,
                    }}
                >
                    <div style={{ fontSize: '13.5px', fontWeight: 500, color: 'var(--text-primary)' }}>
                        {step.title}
                    </div>
                    {!expanded && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {step.description}
                        </div>
                    )}
                </button>

                {/* Clickable status badge */}
                <button
                    onClick={() => onStatusChange(nextStatus(effectiveStatus))}
                    onMouseEnter={() => setHoveringStatus(true)}
                    onMouseLeave={() => setHoveringStatus(false)}
                    title="Click to cycle status"
                    style={{
                        background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                        flexShrink: 0, opacity: hoveringStatus ? 0.8 : 1,
                        transform: hoveringStatus ? 'scale(0.96)' : 'scale(1)',
                        transition: 'opacity 0.12s, transform 0.12s',
                    }}
                    aria-label={`Current status: ${effectiveStatus}. Click to change.`}
                >
                    <StatusBadge status={effectiveStatus} />
                </button>
            </div>

            {/* Body */}
            {expanded && (
                <div style={{ padding: '0 16px 16px 40px' }}>
                    <p style={{
                        fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.65',
                        marginBottom: step.substeps && step.substeps.length > 0 ? '12px' : 0,
                    }}>
                        {step.description}
                    </p>

                    {step.substeps && step.substeps.length > 0 && (
                        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '7px' }}>
                            {step.substeps.map((sub, i) => (
                                <li
                                    key={i}
                                    style={{
                                        display: 'flex', alignItems: 'flex-start', gap: '8px',
                                        fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.55',
                                    }}
                                >
                                    <span style={{
                                        color: 'var(--brand)', flexShrink: 0, marginTop: '2px',
                                        fontSize: '10px', fontFamily: 'var(--font-mono)', fontWeight: 600,
                                    }}>
                                        →
                                    </span>
                                    <span>{sub}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {step.tags && step.tags.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '12px' }}>
                            {step.tags.map(tag => (
                                <span
                                    key={tag}
                                    style={{
                                        fontSize: '10px', padding: '2px 7px',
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

interface SectionBlockProps {
    section: SOP['sections'][0];
    stepOverrides: StepStatusOverrides;
    onSetStepStatus: (stepId: string, status: StepStatus) => void;
}

function SectionBlock({ section, stepOverrides, onSetStepStatus }: SectionBlockProps) {
    const effectiveStatuses = section.steps.map(s => stepOverrides[s.id] ?? s.status);
    const doneCount = effectiveStatuses.filter(s => s === 'done').length;
    const progress = Math.round((doneCount / section.steps.length) * 100);

    return (
        <div style={{ marginBottom: '32px' }}>
            {/* Section header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <span style={{ fontSize: '16px' }}>{section.icon}</span>
                <h3 style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{section.title}</h3>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {doneCount}/{section.steps.length}
                </span>
                {/* Mini progress bar */}
                <div style={{ width: '36px', height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{
                        width: `${progress}%`, height: '100%', background: 'var(--brand)',
                        borderRadius: '999px', transition: 'width 0.4s var(--ease-out-quart)',
                    }} />
                </div>
            </div>

            {/* Steps */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {section.steps.map(step => {
                    const effectiveStatus = stepOverrides[step.id] ?? step.status;
                    return (
                        <StepCard
                            key={step.id}
                            step={step}
                            effectiveStatus={effectiveStatus}
                            onStatusChange={(status) => onSetStepStatus(step.id, status)}
                        />
                    );
                })}
            </div>
        </div>
    );
}

interface Props {
    sop: SOP;
    stepOverrides: StepStatusOverrides;
    checklistOverrides: ChecklistOverrides;
    onSetStepStatus: (stepId: string, status: StepStatus) => void;
    onSetChecklistStatus: (itemId: string, status: StepStatus) => void;
    onDeleteSOP?: () => void;
    onEditSOP: () => void; // opens edit modal
    isEdited?: boolean;   // true if a built-in SOP has been overridden
}

export default function SOPView({
    sop,
    stepOverrides, checklistOverrides,
    onSetStepStatus, onSetChecklistStatus,
    onDeleteSOP, onEditSOP, isEdited,
}: Props) {
    // Compute overall progress from effective statuses
    const allSteps = sop.sections.flatMap(s => s.steps);
    const doneSteps = allSteps.filter(st => (stepOverrides[st.id] ?? st.status) === 'done').length;
    const totalSteps = allSteps.length;
    const overallProgress = Math.round((doneSteps / totalSteps) * 100);

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            {/* Main scrollable content */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '32px 36px' }}>
                {/* Header */}
                <div style={{ marginBottom: '28px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
                            {sop.title}
                        </h1>
                        {/* Status Label */}
                        <span style={{
                            fontSize: '10px', fontWeight: 600, padding: '3px 10px', borderRadius: '999px',
                            background: 'rgba(75,216,131,0.06)', color: 'var(--brand)',
                            border: '1px solid rgba(75,216,131,0.18)',
                            textTransform: 'uppercase', letterSpacing: '0.06em',
                        }}>
                            {sop.status}
                        </span>

                        {/* Optional Custom/Edited Badges */}
                        {sop.isCustom && (
                            <span style={{
                                fontSize: '10px', fontWeight: 600, padding: '3px 10px', borderRadius: '999px',
                                background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)',
                                border: '1px solid rgba(255,255,255,0.12)',
                                textTransform: 'uppercase', letterSpacing: '0.06em',
                            }}>Custom</span>
                        )}
                        {isEdited && (
                            <span style={{
                                fontSize: '10px', fontWeight: 600, padding: '3px 10px', borderRadius: '999px',
                                background: 'rgba(250,200,80,0.06)', color: '#FAC850',
                                border: '1px solid rgba(250,200,80,0.20)',
                                textTransform: 'uppercase', letterSpacing: '0.06em',
                            }}>Edited</span>
                        )}
                        {/* Action buttons — right-aligned */}
                        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <button
                                onClick={onEditSOP}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '5px',
                                    background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-default)',
                                    borderRadius: '7px', color: 'var(--text-secondary)', cursor: 'pointer',
                                    fontSize: '11.5px', fontWeight: 500, padding: '4px 12px',
                                    fontFamily: 'var(--font-sans)', transition: 'all 0.12s',
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.10)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                            >
                                <Pencil size={12} />
                                Edit SOP
                            </button>
                            {onDeleteSOP && (
                                <button
                                    onClick={() => {
                                        if (window.confirm(`Delete "${sop.title}"? This cannot be undone.`)) onDeleteSOP();
                                    }}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '5px',
                                        background: 'rgba(232,80,58,0.08)', border: '1px solid rgba(232,80,58,0.25)',
                                        borderRadius: '7px', color: '#E8503A', cursor: 'pointer',
                                        fontSize: '11.5px', fontWeight: 500, padding: '4px 12px',
                                        fontFamily: 'var(--font-sans)', transition: 'all 0.12s',
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(232,80,58,0.16)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(232,80,58,0.08)'; }}
                                >
                                    <Trash2 size={12} />
                                    Delete
                                </button>
                            )}
                        </div>
                    </div>
                    <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.5', maxWidth: '560px' }}>
                        {sop.description}
                    </p>

                    {/* Meta + progress row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '14px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '12px' }}>
                            <GitBranch size={12} />
                            <span style={{ fontFamily: 'var(--font-mono)' }}>{sop.version}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '12px' }}>
                            <Clock size={12} />
                            <span>Updated {sop.lastUpdated}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '12px' }}>
                            <User size={12} />
                            <span>{sop.owner}</span>
                        </div>

                        {/* Progress */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{doneSteps}/{totalSteps} complete</span>
                            <div style={{ width: '80px', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                                <div style={{
                                    width: `${overallProgress}%`, height: '100%', background: 'var(--brand)',
                                    borderRadius: '999px', transition: 'width 0.5s var(--ease-out-expo)',
                                }} />
                            </div>
                            <span style={{
                                fontSize: '11px', fontFamily: 'var(--font-mono)',
                                color: overallProgress === 100 ? 'var(--brand)' : 'var(--text-muted)',
                            }}>
                                {overallProgress}%
                            </span>
                        </div>
                    </div>

                    {/* Interaction Hint */}
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                        padding: '6px 14px', background: 'rgba(91,156,246,0.06)',
                        borderRadius: '999px', border: '1px solid rgba(91,156,246,0.12)',
                        marginTop: '18px', color: '#5B9CF6', fontSize: '11px', fontWeight: 500,
                        letterSpacing: '0.01em',
                    }}>
                        <Info size={13} style={{ flexShrink: 0, opacity: 0.8 }} />
                        <span>Interactive: Click status badges to cycle states or checklist items to toggle completion.</span>
                    </div>
                </div>

                {/* Sections */}
                {sop.sections.map(section => (
                    <SectionBlock
                        key={section.id}
                        section={section}
                        stepOverrides={stepOverrides}
                        onSetStepStatus={onSetStepStatus}
                    />
                ))}
            </div>

            {/* Right panel — Pre-flight checklist only */}
            <div style={{
                width: '272px', flexShrink: 0, height: '100vh', overflowY: 'auto',
                borderLeft: '1px solid var(--border-subtle)',
            }}>
                <Checklist
                    items={sop.checklist}
                    overrides={checklistOverrides}
                    onToggle={onSetChecklistStatus}
                />
            </div>
        </div>
    );
}
