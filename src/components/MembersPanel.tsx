import React, { useState } from 'react';
import type { Member, Activity, MemberRole } from '../types';
import {
    UserPlus,
    Trash2,
    Crown,
    Shield,
    User,
    Eye,
    X,
    Check,
    ChevronDown,
    Users,
} from 'lucide-react';

interface Props {
    members: Member[];
    onAdd: (member: Member) => void;
    onRemove: (id: string) => void;
    onUpdateRole: (id: string, role: MemberRole) => void;
    activities: Activity[];
}

const ROLE_CONFIG: Record<MemberRole, { label: string; icon: typeof Crown; color: string; desc: string }> = {
    owner: { label: 'Owner', icon: Crown, color: '#E6A817', desc: 'Full access, cannot be removed' },
    admin: { label: 'Admin', icon: Shield, color: '#5B9CF6', desc: 'Can edit SOPs and manage members' },
    member: { label: 'Member', icon: User, color: '#4BD883', desc: 'Can view and mark items done' },
    viewer: { label: 'Viewer', icon: Eye, color: '#555552', desc: 'Read-only access' },
};

const AVATAR_COLORS = [
    '#4BD883', '#5B9CF6', '#E6A817', '#E8503A', '#A78BFA',
    '#F472B6', '#34D399', '#60A5FA', '#FCD34D', '#FB923C',
];

function generateInitials(name: string): string {
    return name.trim().split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';
}

function RoleBadge({ role }: { role: MemberRole }) {
    const cfg = ROLE_CONFIG[role];
    const Icon = cfg.icon;
    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px 2px 6px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 500,
                color: cfg.color,
                background: `${cfg.color}15`,
                whiteSpace: 'nowrap',
            }}
        >
            <Icon size={10} />
            {cfg.label}
        </span>
    );
}

function AddMemberModal({ onClose, onAdd, existingMembers }: {
    onClose: () => void;
    onAdd: (m: Member) => void;
    existingMembers: Member[];
}) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<MemberRole>('member');
    const [error, setError] = useState('');
    const [showRoleMenu, setShowRoleMenu] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) { setError('Name is required'); return; }
        if (!email.trim() || !email.includes('@')) { setError('Enter a valid email'); return; }
        if (existingMembers.some(m => m.email.toLowerCase() === email.toLowerCase())) {
            setError('This email is already a member');
            return;
        }
        const colorIndex = existingMembers.length % AVATAR_COLORS.length;
        onAdd({
            id: `member-${Date.now()}`,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            role,
            addedAt: new Date().toISOString().slice(0, 10),
            initials: generateInitials(name),
            color: AVATAR_COLORS[colorIndex],
        });
        onClose();
    };

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.75)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 100,
                padding: '20px',
            }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '400px',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-xl)',
                    padding: '28px',
                    animation: 'slideUp 0.25s var(--ease-out-expo)',
                }}
            >
                <style>{`
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(16px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                    <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>Add Team Member</h2>
                    <button
                        onClick={onClose}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px', borderRadius: '6px' }}
                    >
                        <X size={16} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {error && (
                        <div style={{ fontSize: '12px', color: 'var(--status-error)', padding: '8px 12px', background: 'rgba(232,80,58,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(232,80,58,0.15)' }}>
                            {error}
                        </div>
                    )}

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 500 }}>
                            Full Name
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={e => { setName(e.target.value); setError(''); }}
                            placeholder="e.g. Arun Kumar"
                            autoFocus
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                background: 'var(--bg-input)',
                                border: '1px solid var(--border-default)',
                                borderRadius: 'var(--radius-md)',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                fontFamily: 'var(--font-sans)',
                                outline: 'none',
                                transition: 'border-color 0.15s',
                            }}
                            onFocus={e => (e.target.style.borderColor = 'var(--brand)')}
                            onBlur={e => (e.target.style.borderColor = 'var(--border-default)')}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 500 }}>
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => { setEmail(e.target.value); setError(''); }}
                            placeholder="e.g. arun@calorai.ai"
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                background: 'var(--bg-input)',
                                border: '1px solid var(--border-default)',
                                borderRadius: 'var(--radius-md)',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                fontFamily: 'var(--font-sans)',
                                outline: 'none',
                                transition: 'border-color 0.15s',
                            }}
                            onFocus={e => (e.target.style.borderColor = 'var(--brand)')}
                            onBlur={e => (e.target.style.borderColor = 'var(--border-default)')}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 500 }}>
                            Role
                        </label>
                        <div style={{ position: 'relative' }}>
                            <button
                                type="button"
                                onClick={() => setShowRoleMenu(r => !r)}
                                style={{
                                    width: '100%',
                                    padding: '10px 12px',
                                    background: 'var(--bg-input)',
                                    border: '1px solid var(--border-default)',
                                    borderRadius: 'var(--radius-md)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                }}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <RoleBadge role={role} />
                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{ROLE_CONFIG[role].desc}</span>
                                </span>
                                <ChevronDown size={14} color="var(--text-muted)" />
                            </button>
                            {showRoleMenu && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: 'calc(100% + 4px)',
                                        left: 0,
                                        right: 0,
                                        background: 'var(--bg-elevated)',
                                        border: '1px solid var(--border-default)',
                                        borderRadius: 'var(--radius-md)',
                                        overflow: 'hidden',
                                        zIndex: 10,
                                        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                                    }}
                                >
                                    {(['admin', 'member', 'viewer'] as MemberRole[]).map(r => (
                                        <button
                                            key={r}
                                            type="button"
                                            onClick={() => { setRole(r); setShowRoleMenu(false); }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                width: '100%',
                                                padding: '10px 12px',
                                                background: role === r ? 'var(--bg-hover)' : 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                textAlign: 'left',
                                            }}
                                        >
                                            <RoleBadge role={r} />
                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{ROLE_CONFIG[r].desc}</span>
                                            {role === r && <Check size={12} color="var(--brand)" style={{ marginLeft: 'auto' }} />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        style={{
                            width: '100%',
                            padding: '11px',
                            background: 'var(--brand)',
                            color: '#000',
                            border: 'none',
                            borderRadius: 'var(--radius-md)',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            marginTop: '4px',
                            transition: 'opacity 0.15s',
                            fontFamily: 'var(--font-sans)',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.opacity = '0.9')}
                        onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                    >
                        Add Member
                    </button>
                </form>
            </div>
        </div>
    );
}

export default function MembersPanel({ members, onAdd, onRemove, onUpdateRole, activities }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

    return (
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px 36px' }}>
            {showModal && (
                <AddMemberModal
                    onClose={() => setShowModal(false)}
                    onAdd={onAdd}
                    existingMembers={members}
                />
            )}

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px', marginBottom: '4px' }}>
                        Team Members
                    </h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {members.length} {members.length === 1 ? 'person' : 'people'} with access to the SOP Dashboard
                    </p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '7px',
                        padding: '9px 16px',
                        background: 'var(--brand)',
                        color: '#000',
                        border: 'none',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'opacity 0.15s',
                        fontFamily: 'var(--font-sans)',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '0.88')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                >
                    <UserPlus size={14} />
                    Add Member
                </button>
            </div>

            {/* Members grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px', marginBottom: '40px' }}>
                {members.map(member => {
                    const cfg = ROLE_CONFIG[member.role];
                    const Icon = cfg.icon;
                    return (
                        <div
                            key={member.id}
                            style={{
                                background: 'var(--bg-surface)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: 'var(--radius-lg)',
                                padding: '18px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '14px',
                                transition: 'border-color 0.15s',
                                position: 'relative',
                            }}
                            onMouseEnter={e => ((e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-default)')}
                            onMouseLeave={e => ((e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-subtle)')}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                {/* Avatar */}
                                <div
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        background: member.color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '14px',
                                        fontWeight: 700,
                                        color: '#000',
                                        flexShrink: 0,
                                    }}
                                >
                                    {member.initials}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }} className="truncate">
                                        {member.name}
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }} className="truncate">
                                        {member.email}
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <RoleBadge role={member.role} />
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                    Since {member.addedAt}
                                </span>
                            </div>

                            {/* Actions */}
                            {member.role !== 'owner' && (
                                <div style={{ display: 'flex', gap: '6px', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                                    {(['admin', 'member', 'viewer'] as MemberRole[]).map(r => (
                                        <button
                                            key={r}
                                            onClick={() => onUpdateRole(member.id, r)}
                                            title={`Set as ${r}`}
                                            style={{
                                                flex: 1,
                                                padding: '5px 0',
                                                borderRadius: 'var(--radius-sm)',
                                                border: `1px solid ${member.role === r ? ROLE_CONFIG[r].color + '40' : 'var(--border-subtle)'}`,
                                                background: member.role === r ? ROLE_CONFIG[r].color + '12' : 'transparent',
                                                color: member.role === r ? ROLE_CONFIG[r].color : 'var(--text-muted)',
                                                fontSize: '11px',
                                                fontWeight: member.role === r ? 600 : 400,
                                                cursor: 'pointer',
                                                transition: 'all 0.15s',
                                                fontFamily: 'var(--font-sans)',
                                            }}
                                        >
                                            {r}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => setConfirmRemove(member.id)}
                                        style={{
                                            padding: '5px 8px',
                                            borderRadius: 'var(--radius-sm)',
                                            border: '1px solid var(--border-subtle)',
                                            background: 'transparent',
                                            color: 'var(--text-muted)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            transition: 'all 0.15s',
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.borderColor = 'rgba(232,80,58,0.4)';
                                            e.currentTarget.style.color = 'var(--status-error)';
                                            e.currentTarget.style.background = 'rgba(232,80,58,0.06)';
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.borderColor = 'var(--border-subtle)';
                                            e.currentTarget.style.color = 'var(--text-muted)';
                                            e.currentTarget.style.background = 'transparent';
                                        }}
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            )}

                            {/* Confirm remove */}
                            {confirmRemove === member.id && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        background: 'rgba(8,8,8,0.92)',
                                        borderRadius: 'var(--radius-lg)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '10px',
                                        padding: '16px',
                                        backdropFilter: 'blur(2px)',
                                    }}
                                >
                                    <p style={{ fontSize: '13px', color: 'var(--text-primary)', textAlign: 'center' }}>
                                        Remove <strong>{member.name}</strong>?
                                    </p>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                            onClick={() => setConfirmRemove(null)}
                                            style={{
                                                padding: '7px 14px', borderRadius: 'var(--radius-sm)',
                                                border: '1px solid var(--border-default)', background: 'transparent',
                                                color: 'var(--text-secondary)', fontSize: '12px', cursor: 'pointer',
                                                fontFamily: 'var(--font-sans)',
                                            }}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={() => { onRemove(member.id); setConfirmRemove(null); }}
                                            style={{
                                                padding: '7px 14px', borderRadius: 'var(--radius-sm)',
                                                border: 'none', background: 'var(--status-error)',
                                                color: '#fff', fontSize: '12px', cursor: 'pointer', fontWeight: 600,
                                                fontFamily: 'var(--font-sans)',
                                            }}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Empty state */}
                {members.length === 0 && (
                    <div
                        style={{
                            gridColumn: '1 / -1',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '48px',
                            color: 'var(--text-muted)',
                            border: '1px dashed var(--border-subtle)',
                            borderRadius: 'var(--radius-lg)',
                        }}
                    >
                        <Users size={32} strokeWidth={1.5} />
                        <p style={{ fontSize: '14px' }}>No members yet. Add your first team member.</p>
                    </div>
                )}
            </div>

            {/* Role legend */}
            <div>
                <h2 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px', letterSpacing: '-0.2px' }}>
                    Role Permissions
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '10px' }}>
                    {(Object.entries(ROLE_CONFIG) as [MemberRole, typeof ROLE_CONFIG[MemberRole]][]).map(([role, cfg]) => {
                        const Icon = cfg.icon;
                        return (
                            <div
                                key={role}
                                style={{
                                    padding: '14px 16px',
                                    background: 'var(--bg-surface)',
                                    border: '1px solid var(--border-subtle)',
                                    borderRadius: 'var(--radius-md)',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '10px',
                                }}
                            >
                                <Icon size={14} color={cfg.color} style={{ marginTop: '1px', flexShrink: 0 }} />
                                <div>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: cfg.color, marginBottom: '2px' }}>{cfg.label}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.4' }}>{cfg.desc}</div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
