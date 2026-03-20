import React from 'react';
import type { Member } from '../types';
import {
    Activity,
    Users,
    Shield,
    Zap,
    Rocket,
    Menu,
    X,
    ChevronRight,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

type View = 'monitoring' | 'testing' | 'deployment' | 'members';

interface Props {
    activeView: View;
    onNavigate: (view: View) => void;
    members: Member[];
    isOpen: boolean;
    onToggle: () => void;
}

const NAV_ITEMS = [
    {
        id: 'monitoring' as View,
        label: 'Monitoring SOP',
        icon: Activity,
        badge: 'v1.0',
        statusColor: '#4BD883',
    },
    {
        id: 'testing' as View,
        label: 'Testing SOP',
        icon: Zap,
        badge: 'v1.2',
        statusColor: '#4BD883',
    },
    {
        id: 'deployment' as View,
        label: 'Deployment SOP',
        icon: Rocket,
        badge: 'v1.1',
        statusColor: '#4BD883',
    },
];

export default function Sidebar({ activeView, onNavigate, members, isOpen, onToggle }: Props) {
    return (
        <aside
            style={{
                width: isOpen ? '240px' : '60px',
                minWidth: isOpen ? '240px' : '60px',
                height: '100vh',
                position: 'sticky',
                top: 0,
                display: 'flex',
                flexDirection: 'column',
                background: 'var(--bg-surface)',
                borderRight: '1px solid var(--border-subtle)',
                transition: 'width 0.3s var(--ease-out-quart), min-width 0.3s var(--ease-out-quart)',
                overflow: 'hidden',
                zIndex: 10,
                flexShrink: 0,
            }}
        >
            {/* Header */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: isOpen ? '20px 16px 16px' : '20px 0 16px',
                    justifyContent: isOpen ? 'flex-start' : 'center',
                    borderBottom: '1px solid var(--border-subtle)',
                    flexShrink: 0,
                }}
            >
                {/* Logo */}
                <div
                    style={{
                        width: '30px',
                        height: '30px',
                        background: 'var(--brand)',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        fontSize: '14px',
                        fontWeight: 800,
                        color: '#000',
                        letterSpacing: '-0.5px',
                    }}
                >
                    C
                </div>
                {isOpen && (
                    <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                            CalorAI
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                            SOP Dashboard
                        </div>
                    </div>
                )}
                <button
                    onClick={onToggle}
                    aria-label="Toggle sidebar"
                    style={{
                        marginLeft: 'auto',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: '4px',
                        flexShrink: 0,
                        transition: 'color 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                >
                    {isOpen ? <X size={15} /> : <Menu size={15} />}
                </button>
            </div>

            {/* Nav Label */}
            {isOpen && (
                <div
                    style={{
                        padding: '16px 16px 8px',
                        fontSize: '10px',
                        fontWeight: 600,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: 'var(--text-muted)',
                        flexShrink: 0,
                    }}
                >
                    Procedures
                </div>
            )}

            {/* Nav Items */}
            <nav style={{ flex: 1, padding: isOpen ? '0 8px' : '8px 8px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {NAV_ITEMS.map(item => {
                    const Icon = item.icon;
                    const isActive = activeView === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            title={!isOpen ? item.label : undefined}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: isOpen ? '9px 10px' : '9px 0',
                                justifyContent: isOpen ? 'flex-start' : 'center',
                                borderRadius: 'var(--radius-md)',
                                border: 'none',
                                width: '100%',
                                cursor: 'pointer',
                                background: isActive ? 'var(--brand-dim)' : 'transparent',
                                color: isActive ? 'var(--brand)' : 'var(--text-secondary)',
                                transition: 'all 0.15s var(--ease-out-quart)',
                                textAlign: 'left',
                                position: 'relative',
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
                            <Icon size={15} strokeWidth={isActive ? 2.5 : 2} style={{ flexShrink: 0 }} />
                            {isOpen && (
                                <>
                                    <span style={{ fontSize: '13px', fontWeight: isActive ? 600 : 400, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {item.label}
                                    </span>
                                    <span style={{
                                        fontSize: '10px',
                                        color: isActive ? 'var(--brand)' : 'var(--text-muted)',
                                        fontFamily: 'var(--font-mono)',
                                        flexShrink: 0,
                                    }}>
                                        {item.badge}
                                    </span>
                                </>
                            )}
                            {isActive && isOpen && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        left: '2px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        width: '3px',
                                        height: '60%',
                                        background: 'var(--brand)',
                                        borderRadius: '0 2px 2px 0',
                                    }}
                                />
                            )}
                        </button>
                    );
                })}

                {/* Divider */}
                <div style={{ margin: '8px 4px', borderTop: '1px solid var(--border-subtle)' }} />

                {/* Members */}
                <button
                    onClick={() => onNavigate('members')}
                    title={!isOpen ? 'Team Members' : undefined}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: isOpen ? '9px 10px' : '9px 0',
                        justifyContent: isOpen ? 'flex-start' : 'center',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        width: '100%',
                        cursor: 'pointer',
                        background: activeView === 'members' ? 'var(--brand-dim)' : 'transparent',
                        color: activeView === 'members' ? 'var(--brand)' : 'var(--text-secondary)',
                        transition: 'all 0.15s var(--ease-out-quart)',
                        position: 'relative',
                    }}
                    onMouseEnter={e => {
                        if (activeView !== 'members') {
                            e.currentTarget.style.background = 'var(--bg-hover)';
                            e.currentTarget.style.color = 'var(--text-primary)';
                        }
                    }}
                    onMouseLeave={e => {
                        if (activeView !== 'members') {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = 'var(--text-secondary)';
                        }
                    }}
                >
                    <Users size={15} strokeWidth={activeView === 'members' ? 2.5 : 2} style={{ flexShrink: 0 }} />
                    {isOpen && (
                        <>
                            <span style={{ fontSize: '13px', fontWeight: activeView === 'members' ? 600 : 400, flex: 1 }}>Team Members</span>
                            <span style={{
                                fontSize: '10px',
                                background: activeView === 'members' ? 'var(--brand)' : 'rgba(255,255,255,0.10)',
                                color: activeView === 'members' ? '#000' : 'var(--text-secondary)',
                                borderRadius: '999px',
                                padding: '1px 6px',
                                fontWeight: 600,
                                flexShrink: 0,
                            }}>
                                {members.length}
                            </span>
                        </>
                    )}
                    {activeView === 'members' && isOpen && (
                        <div
                            style={{
                                position: 'absolute',
                                left: '2px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                width: '3px',
                                height: '60%',
                                background: 'var(--brand)',
                                borderRadius: '0 2px 2px 0',
                            }}
                        />
                    )}
                </button>
            </nav>

            {/* Footer — member avatars */}
            {isOpen && (
                <div
                    style={{
                        padding: '12px 16px',
                        borderTop: '1px solid var(--border-subtle)',
                        flexShrink: 0,
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ display: 'flex' }}>
                            {members.slice(0, 4).map((m, i) => (
                                <div
                                    key={m.id}
                                    title={m.name}
                                    style={{
                                        width: '24px',
                                        height: '24px',
                                        borderRadius: '50%',
                                        background: m.color || 'var(--brand)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '9px',
                                        fontWeight: 700,
                                        color: '#000',
                                        border: '2px solid var(--bg-surface)',
                                        marginLeft: i > 0 ? '-6px' : '0',
                                        zIndex: members.length - i,
                                        position: 'relative',
                                    }}
                                >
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
