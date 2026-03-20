import React from 'react';
import type { Member, SOP } from '../types';
import {
    Activity,
    Users,
    Zap,
    Rocket,
    Menu,
    X,
    Plus,
    Trash2,
    FileText,
} from 'lucide-react';

interface Props {
    activeView: string;
    onNavigate: (view: string) => void;
    members: Member[];
    isOpen: boolean;
    onToggle: () => void;
    customSOPs: SOP[];
    sopEdits: Record<string, SOP>; // which built-in SOPs have content overrides
    onCreateNew: () => void;
    onDeleteCustom: (slug: string) => void;
}

const BUILT_IN_NAV = [
    { id: 'monitoring', label: 'Monitoring SOP', icon: Activity, badge: 'v1.0' },
    { id: 'testing', label: 'Testing SOP', icon: Zap, badge: 'v1.2' },
    { id: 'deployment', label: 'Deployment SOP', icon: Rocket, badge: 'v1.1' },
];

function NavButton({
    label, icon: Icon, badge, isActive, isOpen,
    onNavigate, extra,
}: {
    label: string; icon: React.ElementType; badge?: string;
    isActive: boolean; isOpen: boolean;
    onNavigate: () => void;
    extra?: React.ReactNode;
}) {
    return (
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <button
                onClick={onNavigate}
                title={!isOpen ? label : undefined}
                style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: isOpen ? '9px 10px' : '9px 0',
                    justifyContent: isOpen ? 'flex-start' : 'center',
                    borderRadius: 'var(--radius-md)',
                    border: 'none', width: '100%', cursor: 'pointer',
                    background: isActive ? 'var(--brand-dim)' : 'transparent',
                    color: isActive ? 'var(--brand)' : 'var(--text-secondary)',
                    transition: 'all 0.15s var(--ease-out-quart)',
                    textAlign: 'left',
                }}
                onMouseEnter={e => {
                    if (!isActive) {
                        e.currentTarget.style.background = 'var(--bg-hover)';
                        e.currentTarget.style.color = 'var(--text-primary)';
                    }
                }}
                onMouseLeave={e => {
                    if (!isActive) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = 'var(--text-secondary)';
                    }
                }}
            >
                {/* Active indicator */}
                {isActive && isOpen && (
                    <div style={{
                        position: 'absolute', left: '2px', top: '50%',
                        transform: 'translateY(-50%)',
                        width: '3px', height: '60%',
                        background: 'var(--brand)', borderRadius: '0 2px 2px 0',
                    }} />
                )}
                <Icon size={15} strokeWidth={isActive ? 2.5 : 2} style={{ flexShrink: 0 }} />
                {isOpen && (
                    <>
                        <span style={{
                            fontSize: '13px', fontWeight: isActive ? 600 : 400,
                            flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        }}>
                            {label}
                        </span>
                        {badge && (
                            <span style={{
                                fontSize: '10px', color: isActive ? 'var(--brand)' : 'var(--text-muted)',
                                fontFamily: 'var(--font-mono)', flexShrink: 0,
                            }}>
                                {badge}
                            </span>
                        )}
                    </>
                )}
            </button>
            {/* Extra slot (e.g. delete button for custom SOPs) */}
            {isOpen && extra}
        </div>
    );
}

export default function Sidebar({
    activeView, onNavigate, members, isOpen, onToggle,
    customSOPs, sopEdits, onCreateNew, onDeleteCustom,
}: Props) {
    return (
        <aside style={{
            width: isOpen ? '240px' : '60px',
            minWidth: isOpen ? '240px' : '60px',
            height: '100vh', position: 'sticky', top: 0,
            display: 'flex', flexDirection: 'column',
            background: 'var(--bg-surface)',
            borderRight: '1px solid var(--border-subtle)',
            transition: 'width 0.3s var(--ease-out-quart), min-width 0.3s var(--ease-out-quart)',
            overflow: 'hidden', zIndex: 10, flexShrink: 0,
        }}>

            {/* ── Header ── */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: isOpen ? '20px 16px 16px' : '20px 0 16px',
                justifyContent: isOpen ? 'flex-start' : 'center',
                borderBottom: '1px solid var(--border-subtle)', flexShrink: 0,
            }}>
                <img
                    src="/logo.png"
                    alt="CalorAI"
                    style={{
                        width: '32px', height: '32px',
                        borderRadius: '6px',
                        objectFit: 'contain', flexShrink: 0,
                    }}
                />
                {isOpen && (
                    <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>CalorAI</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>SOP Dashboard</div>
                    </div>
                )}
                <button onClick={onToggle} aria-label="Toggle sidebar" style={{
                    marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer',
                    padding: '4px', color: 'var(--text-muted)', display: 'flex',
                    alignItems: 'center', borderRadius: '4px', flexShrink: 0, transition: 'color 0.15s',
                }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
                    {isOpen ? <X size={15} /> : <Menu size={15} />}
                </button>
            </div>

            {/* ── Nav label ── */}
            {isOpen && (
                <div style={{
                    padding: '16px 16px 8px', fontSize: '10px', fontWeight: 600,
                    letterSpacing: '0.08em', textTransform: 'uppercase',
                    color: 'var(--text-muted)', flexShrink: 0,
                }}>Procedures</div>
            )}

            {/* ── Scrollable nav ── */}
            <nav style={{ flex: 1, padding: isOpen ? '0 8px' : '8px 8px', display: 'flex', flexDirection: 'column', gap: '2px', overflowY: 'auto' }}>

                {/* Built-in SOPs */}
                {BUILT_IN_NAV.map(item => (
                    <NavButton
                        key={item.id}
                        label={item.label}
                        icon={item.icon}
                        badge={item.badge}
                        isActive={activeView === item.id}
                        isOpen={isOpen}
                        onNavigate={() => onNavigate(item.id)}
                        extra={isOpen && sopEdits[item.id] ? (
                            <span title="This SOP has been edited" style={{
                                width: '6px', height: '6px', borderRadius: '50%',
                                background: '#FAC850', flexShrink: 0, marginRight: '2px',
                            }} />
                        ) : undefined}
                    />
                ))}

                {/* Custom SOPs */}
                {customSOPs.length > 0 && (
                    <>
                        {isOpen && (
                            <div style={{
                                padding: '12px 2px 4px', fontSize: '10px', fontWeight: 600,
                                letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)',
                            }}>Custom</div>
                        )}
                        {!isOpen && <div style={{ margin: '6px 4px', borderTop: '1px solid var(--border-subtle)' }} />}
                        {customSOPs.map(sop => (
                            <NavButton
                                key={sop.slug}
                                label={sop.title}
                                icon={FileText}
                                isActive={activeView === sop.slug}
                                isOpen={isOpen}
                                onNavigate={() => onNavigate(sop.slug)}
                                extra={
                                    <button
                                        onClick={e => { e.stopPropagation(); onDeleteCustom(sop.slug); }}
                                        title="Delete this SOP"
                                        style={{
                                            background: 'none', border: 'none', cursor: 'pointer',
                                            padding: '4px', color: 'var(--text-muted)', borderRadius: '4px',
                                            display: 'flex', alignItems: 'center', flexShrink: 0,
                                            opacity: 0.6,
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.color = '#E8503A'; e.currentTarget.style.opacity = '1'; }}
                                        onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.opacity = '0.6'; }}
                                    >
                                        <Trash2 size={11} />
                                    </button>
                                }
                            />
                        ))}
                    </>
                )}

                {/* + New SOP button */}
                <div style={{ margin: '8px 4px', borderTop: '1px solid var(--border-subtle)' }} />
                <button
                    onClick={onCreateNew}
                    title={!isOpen ? 'New SOP' : undefined}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: isOpen ? '8px 10px' : '8px 0',
                        justifyContent: isOpen ? 'flex-start' : 'center',
                        borderRadius: 'var(--radius-md)',
                        border: '1px dashed rgba(75,216,131,0.3)',
                        width: '100%', cursor: 'pointer',
                        background: 'rgba(75,216,131,0.04)',
                        color: 'var(--brand)',
                        transition: 'all 0.15s',
                        fontFamily: 'var(--font-sans)',
                    }}
                    onMouseEnter={e => {
                        e.currentTarget.style.background = 'rgba(75,216,131,0.10)';
                        e.currentTarget.style.borderColor = 'rgba(75,216,131,0.6)';
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.background = 'rgba(75,216,131,0.04)';
                        e.currentTarget.style.borderColor = 'rgba(75,216,131,0.3)';
                    }}
                >
                    <Plus size={13} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                    {isOpen && (
                        <span style={{ fontSize: '12.5px', fontWeight: 500 }}>New SOP</span>
                    )}
                </button>

                {/* Divider + Members */}
                <div style={{ margin: '6px 0 2px' }} />
                <NavButton
                    label="Team Members"
                    icon={Users}
                    badge={String(members.length)}
                    isActive={activeView === 'members'}
                    isOpen={isOpen}
                    onNavigate={() => onNavigate('members')}
                />
            </nav>

            {/* ── Footer avatars ── */}
            {isOpen && (
                <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-subtle)', flexShrink: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ display: 'flex' }}>
                            {members.slice(0, 4).map((m, i) => (
                                <div key={m.id} title={m.name} style={{
                                    width: '24px', height: '24px', borderRadius: '50%',
                                    background: m.color || 'var(--brand)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '9px', fontWeight: 700, color: '#000',
                                    border: '2px solid var(--bg-surface)',
                                    marginLeft: i > 0 ? '-6px' : '0',
                                    zIndex: members.length - i, position: 'relative',
                                }}>
                                    {m.initials.slice(0, 1)}
                                </div>
                            ))}
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {members.length} {members.length === 1 ? 'member' : 'members'}
                        </span>
                    </div>
                </div>
            )}
        </aside>
    );
}
