import React, { useState, useEffect } from 'react';
import './index.css';
import { SOPS, DEFAULT_MEMBERS, DEFAULT_ACTIVITIES } from './data';
import type { SOP, Member, Activity } from './types';
import Sidebar from './components/Sidebar';
import SOPView from './components/SOPView';
import MembersPanel from './components/MembersPanel';
import ActivityFeed from './components/ActivityFeed';

type View = 'monitoring' | 'testing' | 'deployment' | 'members';

export default function App() {
  const [activeView, setActiveView] = useState<View>('monitoring');
  const [members, setMembers] = useState<Member[]>(() => {
    try {
      const stored = localStorage.getItem('calorai-sop-members');
      return stored ? JSON.parse(stored) : DEFAULT_MEMBERS;
    } catch { return DEFAULT_MEMBERS; }
  });
  const [activities, setActivities] = useState<Activity[]>(() => {
    try {
      const stored = localStorage.getItem('calorai-sop-activities');
      return stored ? JSON.parse(stored) : DEFAULT_ACTIVITIES;
    } catch { return DEFAULT_ACTIVITIES; }
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    localStorage.setItem('calorai-sop-members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('calorai-sop-activities', JSON.stringify(activities));
  }, [activities]);

  const addMember = (member: Member) => {
    setMembers(prev => [...prev, member]);
    const activity: Activity = {
      id: `act-${Date.now()}`,
      memberId: member.id,
      memberName: member.name,
      action: `${member.name} was added to the team`,
      timestamp: new Date().toISOString(),
    };
    setActivities(prev => [activity, ...prev]);
  };

  const removeMember = (id: string) => {
    const member = members.find(m => m.id === id);
    if (!member || member.role === 'owner') return;
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const updateMemberRole = (id: string, role: Member['role']) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, role } : m));
  };

  const activeSOP = SOPS.find(s => s.slug === activeView);

  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        minHeight: '100vh',
        background: 'var(--bg-page)',
        overflow: 'hidden',
      }}
    >
      <Sidebar
        activeView={activeView}
        onNavigate={(v) => setActiveView(v as View)}
        members={members}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(o => !o)}
      />

      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          transition: 'margin-left 0.3s var(--ease-out-quart)',
        }}
      >
        {activeView === 'members' ? (
          <MembersPanel
            members={members}
            onAdd={addMember}
            onRemove={removeMember}
            onUpdateRole={updateMemberRole}
            activities={activities}
          />
        ) : activeSOP ? (
          <SOPView
            sop={activeSOP}
            members={members}
            activities={activities.filter(a => a.sopSlug === activeSOP.slug)}
          />
        ) : null}
      </main>
    </div>
  );
}
