import React, { useState, useEffect } from 'react';
import './index.css';
import { SOPS, DEFAULT_MEMBERS, DEFAULT_ACTIVITIES } from './data';
import type { SOP, Member, Activity, AllSOPOverrides, StepStatus } from './types';
import Sidebar from './components/Sidebar';
import SOPView from './components/SOPView';
import MembersPanel from './components/MembersPanel';
import CreateSOPModal from './components/CreateSOPModal';

const EMPTY_OVERRIDES: AllSOPOverrides = {};

export default function App() {
  const [activeView, setActiveView] = useState<string>('monitoring');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Which SOP is being created/edited — undefined = no modal open
  const [editingSOPSlug, setEditingSOPSlug] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // ── Members ──
  const [members, setMembers] = useState<Member[]>(() => {
    try { return JSON.parse(localStorage.getItem('calorai-sop-members') || 'null') || DEFAULT_MEMBERS; }
    catch { return DEFAULT_MEMBERS; }
  });

  // ── Activity log ──
  const [activities, setActivities] = useState<Activity[]>(() => {
    try { return JSON.parse(localStorage.getItem('calorai-sop-activities') || 'null') || DEFAULT_ACTIVITIES; }
    catch { return DEFAULT_ACTIVITIES; }
  });

  // ── Custom SOPs (user-created) ──
  const [customSOPs, setCustomSOPs] = useState<SOP[]>(() => {
    try { return JSON.parse(localStorage.getItem('calorai-sop-custom') || 'null') || []; }
    catch { return []; }
  });

  // ── SOP content edits: overrides for built-in SOPs ──
  // Key = SOP slug, Value = full edited SOP object
  const [sopEdits, setSopEdits] = useState<Record<string, SOP>>(() => {
    try { return JSON.parse(localStorage.getItem('calorai-sop-edits') || 'null') || {}; }
    catch { return {}; }
  });

  // ── Step / checklist status overrides (interactive UI state) ──
  const [overrides, setOverrides] = useState<AllSOPOverrides>(() => {
    try { return JSON.parse(localStorage.getItem('calorai-sop-overrides-v2') || 'null') || EMPTY_OVERRIDES; }
    catch { return EMPTY_OVERRIDES; }
  });

  // Persist everything
  useEffect(() => { localStorage.setItem('calorai-sop-members', JSON.stringify(members)); }, [members]);
  useEffect(() => { localStorage.setItem('calorai-sop-activities', JSON.stringify(activities)); }, [activities]);
  useEffect(() => { localStorage.setItem('calorai-sop-custom', JSON.stringify(customSOPs)); }, [customSOPs]);
  useEffect(() => { localStorage.setItem('calorai-sop-edits', JSON.stringify(sopEdits)); }, [sopEdits]);
  useEffect(() => { localStorage.setItem('calorai-sop-overrides-v2', JSON.stringify(overrides)); }, [overrides]);

  // All SOPs: built-in (possibly overridden) + custom
  const builtInSlugs = new Set(SOPS.map(s => s.slug));
  const allSOPs: SOP[] = [
    ...SOPS.map(s => sopEdits[s.slug] ? { ...sopEdits[s.slug], isCustom: false } : s),
    ...customSOPs,
  ];

  // ── Status overrides ──
  const setStepStatus = (sopSlug: string, stepId: string, status: StepStatus) => {
    setOverrides(prev => ({
      ...prev,
      [sopSlug]: {
        steps: { ...(prev[sopSlug]?.steps || {}), [stepId]: status },
        checklist: prev[sopSlug]?.checklist || {},
      },
    }));
  };

  const setChecklistStatus = (sopSlug: string, itemId: string, status: StepStatus) => {
    setOverrides(prev => ({
      ...prev,
      [sopSlug]: {
        steps: prev[sopSlug]?.steps || {},
        checklist: { ...(prev[sopSlug]?.checklist || {}), [itemId]: status },
      },
    }));
  };

  // ── Create / Edit / Delete handlers ──

  /** Called when saving from the CREATE modal */
  const addCustomSOP = (sop: SOP) => {
    setCustomSOPs(prev => [...prev, sop]);
    setActiveView(sop.slug);
    setShowCreateModal(false);
  };

  /** Called when saving from the EDIT modal (built-in OR custom) */
  const saveSOPEdit = (sop: SOP) => {
    if (builtInSlugs.has(sop.slug)) {
      // Built-in: store as an edit override
      setSopEdits(prev => ({ ...prev, [sop.slug]: sop }));
    } else {
      // Custom: update in-place
      setCustomSOPs(prev => prev.map(s => s.slug === sop.slug ? sop : s));
    }
    setEditingSOPSlug(null);
  };

  /** Reset a built-in SOP to its original data.ts content */
  const resetSOPEdit = (slug: string) => {
    setSopEdits(prev => { const n = { ...prev }; delete n[slug]; return n; });
    setEditingSOPSlug(null);
  };

  /** Delete a custom SOP entirely */
  const deleteCustomSOP = (slug: string) => {
    setCustomSOPs(prev => prev.filter(s => s.slug !== slug));
    if (activeView === slug) setActiveView('monitoring');
  };

  // ── Members ──
  const addMember = (member: Member) => {
    setMembers(prev => [...prev, member]);
    setActivities(prev => [{
      id: `act-${Date.now()}`, memberId: member.id, memberName: member.name,
      action: `${member.name} was added to the team`, timestamp: new Date().toISOString(),
    }, ...prev]);
  };

  const removeMember = (id: string) => {
    const m = members.find(m => m.id === id);
    if (!m || m.role === 'owner') return;
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const updateMemberRole = (id: string, role: Member['role']) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, role } : m));
  };

  // ── Current view ──
  const activeSOP = allSOPs.find(s => s.slug === activeView);
  const activeOverrides = activeSOP
    ? (overrides[activeSOP.slug] || { steps: {}, checklist: {} })
    : { steps: {}, checklist: {} };

  // The SOP being edited (resolved)
  const editingSOP = editingSOPSlug ? allSOPs.find(s => s.slug === editingSOPSlug) : undefined;

  return (
    <div style={{ display: 'flex', width: '100%', minHeight: '100vh', background: 'var(--bg-page)', overflow: 'hidden' }}>
      <Sidebar
        activeView={activeView}
        onNavigate={(v: string) => setActiveView(v)}
        members={members}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(o => !o)}
        customSOPs={customSOPs}
        sopEdits={sopEdits}
        onCreateNew={() => setShowCreateModal(true)}
        onDeleteCustom={deleteCustomSOP}
      />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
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
            stepOverrides={activeOverrides.steps}
            checklistOverrides={activeOverrides.checklist}
            onSetStepStatus={(stepId: string, status: StepStatus) => setStepStatus(activeSOP.slug, stepId, status)}
            onSetChecklistStatus={(itemId: string, status: StepStatus) => setChecklistStatus(activeSOP.slug, itemId, status)}
            onDeleteSOP={activeSOP.isCustom ? () => deleteCustomSOP(activeSOP.slug) : undefined}
            onEditSOP={() => setEditingSOPSlug(activeSOP.slug)}
            isEdited={builtInSlugs.has(activeSOP.slug) && !!sopEdits[activeSOP.slug]}
          />
        ) : null}
      </main>

      {/* Create new SOP modal */}
      {showCreateModal && (
        <CreateSOPModal
          onSave={addCustomSOP}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {/* Edit existing SOP modal */}
      {editingSOPSlug && editingSOP && (
        <CreateSOPModal
          initialSOP={editingSOP}
          onSave={saveSOPEdit}
          onClose={() => setEditingSOPSlug(null)}
          hasOverride={builtInSlugs.has(editingSOPSlug) && !!sopEdits[editingSOPSlug]}
          onReset={builtInSlugs.has(editingSOPSlug) ? () => resetSOPEdit(editingSOPSlug) : undefined}
        />
      )}
    </div>
  );
}
