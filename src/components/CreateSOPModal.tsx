import React, { useState } from 'react';
import type { SOP, SOPSection, SOPStep, StepStatus } from '../types';
import { X, Plus, Trash2, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

// ── Helpers ──────────────────────────────────────────────────────────────────

function uid() {
    return Math.random().toString(36).slice(2, 10);
}

function slugify(title: string) {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function today() {
    return new Date().toISOString().slice(0, 10);
}

const STATUS_OPTIONS: StepStatus[] = ['pending', 'info', 'done', 'warning', 'critical'];

// ── Step form ─────────────────────────────────────────────────────────────────

interface StepFormProps {
    step: SOPStep;
    onChange: (step: SOPStep) => void;
    onRemove: () => void;
}

function StepForm({ step, onChange, onRemove }: StepFormProps) {
    const [expanded, setExpanded] = useState(true);
    const [substepInput, setSubstepInput] = useState('');

    const addSubstep = () => {
        if (!substepInput.trim()) return;
        onChange({ ...step, substeps: [...(step.substeps || []), substepInput.trim()] });
        setSubstepInput('');
    };

    const editSubstep = (i: number, val: string) => {
        const subs = [...(step.substeps || [])];
        subs[i] = val;
        onChange({ ...step, substeps: subs });
    };

    const removeSubstep = (i: number) => {
        onChange({ ...step, substeps: (step.substeps || []).filter((_, idx) => idx !== i) });
    };

    return (
        <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            overflow: 'hidden',
            marginBottom: '8px',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px' }}>
                <button onClick={() => setExpanded(e => !e)} style={btn('ghost')}>
                    {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
                <input
                    placeholder="Step title *"
                    value={step.title}
                    onChange={e => onChange({ ...step, title: e.target.value })}
                    style={{ ...inputStyle, flex: 1, fontSize: '12.5px', padding: '5px 8px' }}
                />
                <select
                    value={step.status}
                    onChange={e => onChange({ ...step, status: e.target.value as StepStatus })}
                    style={{ ...selectStyle, fontSize: '11px', padding: '4px 6px', width: 'auto' }}
                >
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={onRemove} style={btn('danger')} title="Remove step">
                    <Trash2 size={12} />
                </button>
            </div>

            {expanded && (
                <div style={{ padding: '0 12px 12px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <textarea
                        placeholder="Step description"
                        value={step.description}
                        onChange={e => onChange({ ...step, description: e.target.value })}
                        rows={2}
                        style={{ ...inputStyle, resize: 'vertical', fontSize: '12px', lineHeight: '1.5' }}
                    />
                    <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '5px', fontWeight: 500 }}>
                            Substeps (bullet points)
                        </div>
                        {(step.substeps || []).map((sub, i) => (
                            <div key={i} style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '4px' }}>
                                <span style={{ color: 'var(--brand)', fontSize: '10px', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>→</span>
                                <input
                                    value={sub}
                                    onChange={e => editSubstep(i, e.target.value)}
                                    style={{ ...inputStyle, flex: 1, fontSize: '11.5px', padding: '3px 7px' }}
                                />
                                <button onClick={() => removeSubstep(i)} style={btn('ghost')}>
                                    <X size={10} />
                                </button>
                            </div>
                        ))}
                        <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                            <input
                                placeholder="Add a substep…"
                                value={substepInput}
                                onChange={e => setSubstepInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSubstep())}
                                style={{ ...inputStyle, flex: 1, fontSize: '11.5px', padding: '4px 8px' }}
                            />
                            <button onClick={addSubstep} style={btn('primary')}>
                                <Plus size={11} /> Add
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Section form ──────────────────────────────────────────────────────────────

interface SectionFormProps {
    section: SOPSection;
    onChange: (section: SOPSection) => void;
    onRemove: () => void;
    index: number;
}

function SectionForm({ section, onChange, onRemove, index }: SectionFormProps) {
    const addStep = () => {
        const step: SOPStep = { id: `step-${uid()}`, title: '', description: '', status: 'pending' };
        onChange({ ...section, steps: [...section.steps, step] });
    };

    const updateStep = (i: number, step: SOPStep) => {
        const steps = [...section.steps]; steps[i] = step;
        onChange({ ...section, steps });
    };

    const removeStep = (i: number) => {
        onChange({ ...section, steps: section.steps.filter((_, idx) => idx !== i) });
    };

    return (
        <div style={{
            border: '1px solid var(--border-default)', borderRadius: '10px',
            padding: '14px', background: 'rgba(255,255,255,0.02)', marginBottom: '12px',
        }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', minWidth: '58px' }}>
                    §{index + 1}
                </span>
                <input
                    placeholder="Icon"
                    value={section.icon}
                    onChange={e => onChange({ ...section, icon: e.target.value })}
                    style={{ ...inputStyle, width: '52px', textAlign: 'center', fontSize: '16px', padding: '4px' }}
                    maxLength={4}
                />
                <input
                    placeholder="Section title *"
                    value={section.title}
                    onChange={e => onChange({ ...section, title: e.target.value })}
                    style={{ ...inputStyle, flex: 1, fontWeight: 500 }}
                />
                <button onClick={onRemove} style={btn('danger')} title="Remove section">
                    <Trash2 size={13} />
                </button>
            </div>
            {section.steps.map((step, i) => (
                <StepForm
                    key={step.id}
                    step={step}
                    onChange={s => updateStep(i, s)}
                    onRemove={() => removeStep(i)}
                />
            ))}
            <button onClick={addStep} style={{ ...btn('outline'), width: '100%', justifyContent: 'center', marginTop: '4px' }}>
                <Plus size={12} /> Add Step
            </button>
        </div>
    );
}

// ── Checklist draft type ──────────────────────────────────────────────────────

interface ChecklistDraft { id: string; label: string; required: boolean; }

function sopToChecklistDraft(sop: SOP): ChecklistDraft[] {
    return (sop.checklist || []).map(ci => ({
        id: ci.id,
        label: ci.label,
        required: ci.required,
    }));
}

// ── Main Modal ────────────────────────────────────────────────────────────────

interface Props {
    onSave: (sop: SOP) => void;
    onClose: () => void;
    /** Pass the existing SOP to open in edit mode instead of create mode */
    initialSOP?: SOP;
    /** Called when user clicks "Reset to Default" (built-in SOPs only) */
    onReset?: () => void;
    hasOverride?: boolean; // true when a built-in SOP has been edited
}

export default function CreateSOPModal({ onSave, onClose, initialSOP, onReset, hasOverride }: Props) {
    const isEdit = !!initialSOP;

    const [title, setTitle] = useState(initialSOP?.title || '');
    const [description, setDescription] = useState(initialSOP?.description || '');
    const [category, setCategory] = useState(initialSOP?.category || '');
    const [owner, setOwner] = useState(initialSOP?.owner || '');
    const [status, setStatus] = useState<SOP['status']>(initialSOP?.status || 'active');

    const [sections, setSections] = useState<SOPSection[]>(
        initialSOP?.sections?.length
            ? initialSOP.sections
            : [{ id: `s-${uid()}`, title: '', icon: '📋', steps: [] }]
    );

    const [checklistItems, setChecklistItems] = useState<ChecklistDraft[]>(
        initialSOP ? sopToChecklistDraft(initialSOP) : []
    );
    const [checklistInput, setChecklistInput] = useState('');

    const addSection = () => setSections(prev => [...prev, { id: `s-${uid()}`, title: '', icon: '📋', steps: [] }]);
    const updateSection = (i: number, section: SOPSection) => setSections(prev => { const n = [...prev]; n[i] = section; return n; });
    const removeSection = (i: number) => setSections(prev => prev.filter((_, idx) => idx !== i));

    const addChecklistItem = () => {
        if (!checklistInput.trim()) return;
        setChecklistItems(prev => [...prev, { id: `ci-${uid()}`, label: checklistInput.trim(), required: false }]);
        setChecklistInput('');
    };

    const updateChecklistLabel = (id: string, label: string) => {
        setChecklistItems(prev => prev.map(ci => ci.id === id ? { ...ci, label } : ci));
    };

    const removeChecklistItem = (id: string) => setChecklistItems(prev => prev.filter(ci => ci.id !== id));
    const toggleRequired = (id: string) => setChecklistItems(prev => prev.map(ci => ci.id === id ? { ...ci, required: !ci.required } : ci));

    const isValid = title.trim().length > 0 && sections.some(s => s.title.trim());

    const handleSave = () => {
        if (!isValid) return;
        const sop: SOP = {
            id: initialSOP?.id || `custom-${uid()}`,
            title: title.trim(),
            slug: initialSOP?.slug || (slugify(title) || `custom-${uid()}`),
            description: description.trim() || 'No description provided.',
            version: initialSOP?.version || '1.0.0',
            lastUpdated: today(),
            status,
            category: category.trim() || 'Custom',
            owner: owner.trim() || 'Team',
            isCustom: initialSOP?.isCustom ?? true,
            sections: sections
                .filter(s => s.title.trim())
                .map(s => ({
                    ...s,
                    steps: s.steps.filter(st => st.title.trim()),
                })),
            checklist: checklistItems.map(ci => ({
                id: ci.id,
                label: ci.label,
                status: (initialSOP?.checklist.find(c => c.id === ci.id)?.status || 'pending') as StepStatus,
                required: ci.required,
            })),
        };
        onSave(sop);
    };

    const handleReset = () => {
        if (window.confirm('Reset this SOP to the original built-in version? All your edits will be lost.')) {
            onReset?.();
        }
    };

    return (
        <div
            style={{
                position: 'fixed', inset: 0, zIndex: 1000,
                background: 'rgba(0,0,0,0.75)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '24px',
            }}
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-default)',
                borderRadius: '14px',
                width: '100%', maxWidth: '700px', maxHeight: '90vh',
                display: 'flex', flexDirection: 'column', overflow: 'hidden',
            }}>
                {/* ── Header ── */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '18px 22px', borderBottom: '1px solid var(--border-subtle)', flexShrink: 0,
                }}>
                    <div>
                        <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                            {isEdit ? `Edit — ${initialSOP!.title}` : 'Create New SOP'}
                        </h2>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '3px 0 0' }}>
                            {isEdit
                                ? 'Changes are saved to your browser — override the built-in content'
                                : 'Saved to your browser — no code changes needed'}
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isEdit && onReset && hasOverride && (
                            <button
                                onClick={handleReset}
                                style={{
                                    ...btn('outline'),
                                    fontSize: '11.5px', gap: '5px',
                                    color: 'var(--text-muted)',
                                    borderColor: 'var(--border-default)',
                                }}
                                title="Reset to original built-in version"
                            >
                                <RotateCcw size={12} /> Reset to Default
                            </button>
                        )}
                        <button onClick={onClose} style={btn('ghost')}><X size={16} /></button>
                    </div>
                </div>

                {/* ── Scrollable body ── */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>

                    {/* Basic info */}
                    <div style={sectionLabel}>Basic info</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={labelStyle}>Title *</label>
                            <input
                                placeholder="e.g. Onboarding SOP"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                style={inputStyle}
                                autoFocus
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={labelStyle}>Description</label>
                            <textarea
                                placeholder="What does this SOP cover?"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                rows={2}
                                style={{ ...inputStyle, resize: 'vertical' }}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Category</label>
                            <input placeholder="e.g. Operations" value={category} onChange={e => setCategory(e.target.value)} style={inputStyle} />
                        </div>
                        <div>
                            <label style={labelStyle}>Owner</label>
                            <input placeholder="e.g. Srihari" value={owner} onChange={e => setOwner(e.target.value)} style={inputStyle} />
                        </div>
                        <div>
                            <label style={labelStyle}>Status</label>
                            <select value={status} onChange={e => setStatus(e.target.value as SOP['status'])} style={selectStyle}>
                                <option value="active">Active</option>
                                <option value="draft">Draft</option>
                                <option value="review">Review</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>
                    </div>

                    {/* Sections & Steps */}
                    <div style={{ ...sectionLabel, marginTop: '20px' }}>Sections &amp; Steps</div>
                    {sections.map((section, i) => (
                        <SectionForm
                            key={section.id}
                            index={i}
                            section={section}
                            onChange={s => updateSection(i, s)}
                            onRemove={() => removeSection(i)}
                        />
                    ))}
                    <button onClick={addSection} style={{ ...btn('outline'), width: '100%', justifyContent: 'center' }}>
                        <Plus size={13} /> Add Section
                    </button>

                    {/* Pre-flight Checklist */}
                    <div style={{ ...sectionLabel, marginTop: '20px' }}>
                        Pre-flight Checklist{' '}
                        <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(optional)</span>
                    </div>
                    {checklistItems.map(ci => (
                        <div key={ci.id} style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '5px 8px', borderRadius: '8px',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid var(--border-subtle)',
                            marginBottom: '6px',
                        }}>
                            <input
                                value={ci.label}
                                onChange={e => updateChecklistLabel(ci.id, e.target.value)}
                                style={{ ...inputStyle, flex: 1, fontSize: '12px', padding: '4px 7px', border: 'none', background: 'transparent' }}
                                placeholder="Checklist item label"
                            />
                            <button
                                onClick={() => toggleRequired(ci.id)}
                                style={{
                                    ...btn('ghost'), fontSize: '10px', padding: '2px 7px',
                                    border: `1px solid ${ci.required ? 'rgba(232,80,58,0.4)' : 'var(--border-subtle)'}`,
                                    borderRadius: '999px',
                                    color: ci.required ? '#E8503A' : 'var(--text-muted)',
                                    background: ci.required ? 'rgba(232,80,58,0.08)' : 'transparent',
                                }}
                            >
                                {ci.required ? 'Required' : 'Optional'}
                            </button>
                            <button onClick={() => removeChecklistItem(ci.id)} style={btn('ghost')}>
                                <X size={11} />
                            </button>
                        </div>
                    ))}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                        <input
                            placeholder="Add checklist item… (press Enter)"
                            value={checklistInput}
                            onChange={e => setChecklistInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addChecklistItem())}
                            style={{ ...inputStyle, flex: 1 }}
                        />
                        <button onClick={addChecklistItem} style={btn('primary')}>
                            <Plus size={12} /> Add
                        </button>
                    </div>
                    <div style={{ height: '16px' }} />
                </div>

                {/* ── Footer ── */}
                <div style={{
                    display: 'flex', gap: '10px', justifyContent: 'flex-end',
                    padding: '14px 22px', borderTop: '1px solid var(--border-subtle)',
                    flexShrink: 0, background: 'var(--bg-surface)',
                }}>
                    <button onClick={onClose} style={btn('outline')}>Cancel</button>
                    <button
                        onClick={handleSave}
                        disabled={!isValid}
                        style={{
                            ...btn('primary'),
                            opacity: isValid ? 1 : 0.4,
                            cursor: isValid ? 'pointer' : 'not-allowed',
                            padding: '8px 22px', fontWeight: 600,
                        }}
                    >
                        {isEdit ? '✓ Save Changes' : 'Create SOP'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Micro-styles ──────────────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-default)', borderRadius: '7px',
    color: 'var(--text-primary)', fontSize: '12.5px', padding: '7px 10px',
    outline: 'none', fontFamily: 'var(--font-sans)', boxSizing: 'border-box',
};

const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer' };

const labelStyle: React.CSSProperties = {
    fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)',
    textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '5px',
};

const sectionLabel: React.CSSProperties = {
    fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)',
    textTransform: 'uppercase', letterSpacing: '0.07em',
    borderBottom: '1px solid var(--border-subtle)', paddingBottom: '6px', marginBottom: '12px',
};

function btn(variant: 'primary' | 'ghost' | 'danger' | 'outline'): React.CSSProperties {
    const base: React.CSSProperties = {
        display: 'flex', alignItems: 'center', gap: '5px',
        border: 'none', borderRadius: '7px', fontSize: '12px', fontWeight: 500,
        padding: '6px 12px', cursor: 'pointer', fontFamily: 'var(--font-sans)',
        transition: 'opacity 0.12s', flexShrink: 0,
    };
    if (variant === 'primary') return { ...base, background: 'var(--brand)', color: '#000' };
    if (variant === 'ghost') return { ...base, background: 'none', color: 'var(--text-muted)', padding: '4px 6px' };
    if (variant === 'danger') return { ...base, background: 'none', color: '#E8503A', padding: '4px 6px' };
    if (variant === 'outline') return { ...base, background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-default)' };
    return base;
}
