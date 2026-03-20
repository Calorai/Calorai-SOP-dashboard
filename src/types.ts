// =============================================
// CalorAI SOP Dashboard — Types
// =============================================

export type SOPStatus = 'active' | 'draft' | 'review' | 'archived';
export type StepStatus = 'done' | 'warning' | 'critical' | 'info' | 'pending';
export type MemberRole = 'owner' | 'admin' | 'member' | 'viewer';

export interface SOPStep {
    id: string;
    title: string;
    description: string;
    status: StepStatus;
    substeps?: string[];
    tags?: string[];
}

export interface SOPSection {
    id: string;
    title: string;
    icon: string;
    steps: SOPStep[];
}

export interface SOP {
    id: string;
    title: string;
    slug: string; // URL-safe string — built-in: 'monitoring' | 'testing' | 'deployment'
    description: string;
    version: string;
    lastUpdated: string;
    status: SOPStatus;
    category: string;
    owner: string;
    sections: SOPSection[];
    checklist: ChecklistItem[];
    isCustom?: boolean; // true for user-created SOPs persisted to localStorage
}

export interface ChecklistItem {
    id: string;
    label: string;
    status: StepStatus;
    required: boolean;
}

export interface Member {
    id: string;
    name: string;
    email: string;
    role: MemberRole;
    avatar?: string;
    addedAt: string;
    lastSeen?: string;
    initials: string;
    color: string;
}

export interface Activity {
    id: string;
    memberId: string;
    memberName: string;
    action: string;
    sopSlug?: string;
    timestamp: string;
}

// Persisted overrides for interactive state
export type StepStatusOverrides = Record<string, StepStatus>; // stepId → status
export type ChecklistOverrides = Record<string, StepStatus>;  // checklistItemId → status
export type SOPOverrides = {
    steps: StepStatusOverrides;
    checklist: ChecklistOverrides;
};
export type AllSOPOverrides = Record<string, SOPOverrides>; // sopSlug → overrides
