import React from 'react';
import type { Activity, Member } from '../types';
import { History } from 'lucide-react';

interface Props {
    activities: Activity[];
    members: Member[];
}

function timeAgo(timestamp: string): string {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 2) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

function getMemberColor(members: Member[], memberId: string): string {
    return members.find(m => m.id === memberId)?.color || '#4BD883';
}

function getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

export default function ActivityFeed({ activities, members }: Props) {
    if (activities.length === 0) return null;

    return (
        <div style={{ padding: '16px 16px 20px', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '14px' }}>
                <History size={13} color="var(--text-muted)" />
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Activity
                </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {activities.slice(0, 6).map(activity => (
                    <div key={activity.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        {/* Avatar */}
                        <div
                            style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                background: getMemberColor(members, activity.memberId),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '8px',
                                fontWeight: 700,
                                color: '#000',
                                flexShrink: 0,
                                marginTop: '1px',
                            }}
                        >
                            {getInitials(activity.memberName)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: '1.45', margin: 0 }}>
                                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{activity.memberName}</span>{' '}
                                {activity.action}
                            </p>
                            <p style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
                                {timeAgo(activity.timestamp)}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
