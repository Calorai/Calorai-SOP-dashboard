// =============================================
// CalorAI SOP Dashboard — Data Store
// Based on actual CalorAI funnel documentation
// =============================================

import type { SOP, Member, Activity } from './types';

// ─── MONITORING SOP ─────────────────────────────────────────────────────────
const monitoringSOP: SOP = {
    id: 'sop-monitoring',
    title: 'Monitoring SOP',
    slug: 'monitoring',
    description: 'End-to-end funnel health monitoring — error capture, Slack routing, and uptime checks.',
    version: '1.0.0',
    lastUpdated: '2026-03-20',
    status: 'active',
    category: 'Infrastructure',
    owner: 'Srihari',
    checklist: [
        { id: 'c1', label: 'Sentry alert rules configured (payment + funnel)', status: 'done', required: true },
        { id: 'c2', label: 'SLACK_FUNNEL_WEBHOOK_URL set in Vercel env vars', status: 'done', required: true },
        { id: 'c3', label: 'SLACK_WEBHOOK_URL set for #payment-errors', status: 'done', required: true },
        { id: 'c4', label: 'SENTRY_WEBHOOK_SECRET set and HMAC verified', status: 'done', required: true },
        { id: 'c5', label: 'Health check endpoint pinged by Uptime Robot', status: 'warning', required: true },
        { id: 'c6', label: 'Microsoft Clarity filters created in dashboard', status: 'warning', required: false },
        { id: 'c7', label: 'FunnelErrorBoundary wrapping all 3 routes', status: 'done', required: true },
        { id: 'c8', label: 'All 10 error types tested via test-webhook.js', status: 'done', required: true },
    ],
    sections: [
        {
            id: 's1',
            title: 'Architecture Overview',
            icon: '🏗',
            steps: [
                {
                    id: 'step-1-1',
                    title: 'Four-layer monitoring system',
                    description: 'CalorAI funnel uses a 4-layer monitoring system ensuring every error is captured, reported, routed, and bounded.',
                    status: 'done',
                    substeps: [
                        'Layer 1 — Error Capture (sentryService.ts): Tags every error with error_type, error_source, funnel_stage',
                        'Layer 2 — Slack Router (/api/sentry-webhook): HMAC-verified webhook routing to correct Slack channel',
                        'Layer 3 — Health Check (/api/monitoring/funnel-health): Parallel Supabase + Stripe + n8n + env checks',
                        'Layer 4 — Error Boundary (FunnelErrorBoundary): Class-based boundary showing fallback UI on crash',
                    ],
                    tags: ['architecture', 'sentry', 'slack'],
                },
                {
                    id: 'step-1-2',
                    title: 'Slack channel routing map',
                    description: 'Errors are routed to one of two Slack channels based on error_type tag.',
                    status: 'info',
                    substeps: [
                        '#payment-errors — payment_error, stripe_error, checkout_session_error → SLACK_WEBHOOK_URL',
                        '#funnel-errors — quiz_error, loading_error, api_error, webhook_error, profile_save_error, navigation_error, success_page_error, form_error, validation_error → SLACK_FUNNEL_WEBHOOK_URL',
                        'Fallback: if SLACK_FUNNEL_WEBHOOK_URL not set, funnel errors fall back to SLACK_WEBHOOK_URL',
                    ],
                    tags: ['slack', 'routing'],
                },
            ],
        },
        {
            id: 's2',
            title: 'Error Capture (Layer 1)',
            icon: '📡',
            steps: [
                {
                    id: 'step-2-1',
                    title: 'sentryService.ts — capture functions',
                    description: 'All errors must go through sentryService.ts. Never call Sentry.captureException directly.',
                    status: 'done',
                    substeps: [
                        'capturePaymentError(error, context) → payment_error → #payment-errors',
                        'captureStripeError(error, context) → stripe_error → #payment-errors',
                        'captureCheckoutSessionError(error, planId?, context?) → checkout_session_error → #payment-errors',
                        'captureQuizError(step, stepName, error, formData?) → quiz_error → #funnel-errors',
                        'captureLoadingError(screen, error, context?) → loading_error → #funnel-errors',
                        'captureUserProfileSaveError(error, stage, context?) → profile_save_error → #funnel-errors',
                        'captureNavigationError(from, to, error, context?) → navigation_error → #funnel-errors',
                        'captureSuccessPageError(error, context?) → success_page_error → #funnel-errors',
                        'captureAPIError(error, endpoint?, context?) → api_error → #funnel-errors',
                        'captureWebhookError(error, webhookName?, context?) → webhook_error → #funnel-errors',
                    ],
                    tags: ['sentry', 'errors', 'code'],
                },
                {
                    id: 'step-2-2',
                    title: 'Required tags on every event',
                    description: 'Every Sentry event must include these tags for routing to work correctly.',
                    status: 'info',
                    code: `captureError(error, {
  tags: {
    error_type: "quiz_error",     // Routes to correct Slack channel
    error_source: "new_funnel",   // Alert Rule filter — MUST always be set
    funnel_stage: "quiz",
    replay_url: getReplayUrl(),   // Session replay button in Slack
  }
});`,
                    tags: ['sentry', 'tags'],
                },
            ],
        },
        {
            id: 's3',
            title: 'Slack Webhook Router (Layer 2)',
            icon: '📨',
            steps: [
                {
                    id: 'step-3-1',
                    title: 'Webhook verification flow',
                    description: 'The /api/sentry-webhook endpoint verifies every incoming request using HMAC-SHA256.',
                    status: 'done',
                    substeps: [
                        'Read raw body as text BEFORE JSON.parse (required for HMAC)',
                        'Read sentry-hook-signature header',
                        'Compute HMAC-SHA256 of raw body using SENTRY_WEBHOOK_SECRET',
                        'Compare using timing-safe equals — return HTTP 401 on mismatch',
                        'In local dev: set SENTRY_SKIP_SIG_VERIFY=true to bypass',
                    ],
                    tags: ['security', 'webhook'],
                },
                {
                    id: 'step-3-2',
                    title: 'Sentry alert rules setup',
                    description: 'Two alert rules must be configured in Sentry → Alerts → Alert Rules.',
                    status: 'warning',
                    substeps: [
                        'Rule 1 (Payment): error_source = new_funnel AND error_type in [payment_error, stripe_error, checkout_session_error] → CalorAI Internal Integration webhook',
                        'Rule 2 (Funnel): error_source = new_funnel AND error_type NOT in payment types → CalorAI Internal Integration webhook — threshold: >1 in 5 min',
                        'IMPORTANT: Use Internal Integration (custom webhook), NOT the native Sentry-Slack integration',
                    ],
                    tags: ['sentry', 'alerts'],
                },
            ],
        },
        {
            id: 's4',
            title: 'Health Check Endpoint (Layer 3)',
            icon: '❤️',
            steps: [
                {
                    id: 'step-4-1',
                    title: 'GET /api/monitoring/funnel-health',
                    description: 'Synthetic health check — called every 5 minutes by Uptime Robot or n8n cron.',
                    status: 'done',
                    substeps: [
                        'Supabase: GET REST query to test_user_profile table (Critical)',
                        'Stripe: GET to api.stripe.com/v1/balance (Critical)',
                        'n8n Webhook: HEAD request to NEXT_PUBLIC_N8N_INITIAL_WEBHOOK_URL (Non-critical)',
                        'Env Vars: Verify all 8 required env vars are set (Critical)',
                        'All checks run in parallel via Promise.allSettled()',
                    ],
                    code: `// Status codes:
// healthy  → HTTP 200  (all checks pass)
// degraded → HTTP 200  (1 critical check failed)
// down     → HTTP 503  (2+ critical checks failed)

// Also auto-posts Slack alert if status is degraded or down`,
                    tags: ['health', 'uptime'],
                },
                {
                    id: 'step-4-2',
                    title: 'Setting up external uptime monitoring',
                    description: 'Point Uptime Robot or BetterUptime to the health endpoint.',
                    status: 'warning',
                    substeps: [
                        'URL: https://calorai.ai/api/monitoring/funnel-health',
                        'Interval: Every 5 minutes',
                        'Alert trigger: HTTP 503 response',
                        'Alternative: n8n cron job hitting the endpoint every 5 minutes',
                    ],
                    tags: ['uptime', 'cron'],
                },
            ],
        },
        {
            id: 's5',
            title: 'Error Boundary (Layer 4)',
            icon: '🛡',
            steps: [
                {
                    id: 'step-5-1',
                    title: 'FunnelErrorBoundary — page coverage',
                    description: 'All three main funnel routes must be wrapped with the error boundary.',
                    status: 'done',
                    substeps: [
                        '/form → FormPage wrapped with <FunnelErrorBoundary page="quiz">',
                        '/payment → PaymentPage inside Suspense wrapped with <FunnelErrorBoundary page="payment">',
                        '/success → SuccessPageContent inside Suspense wrapped with <FunnelErrorBoundary page="success">',
                    ],
                    tags: ['react', 'boundary'],
                },
                {
                    id: 'step-5-2',
                    title: 'What the boundary does on crash',
                    description: 'On componentDidCatch, the boundary fires the right capture function and shows a fallback UI.',
                    status: 'info',
                    substeps: [
                        'page="quiz" → captureQuizError(step, stepName, error)',
                        'page="loading" | "benefits" → captureLoadingError(screen, error)',
                        'page="success" | "confirmation" → captureSuccessPageError(error)',
                        'page="payment" → Sentry.captureException with checkout_session_error tag',
                        'Also fires Clarity event "funnel_crash" for session filtering',
                        'Fallback UI: "Something went wrong" card with Try Again + Refresh Page buttons',
                    ],
                    tags: ['react', 'ux', 'boundary'],
                },
            ],
        },
        {
            id: 's6',
            title: 'Environment Variables Reference',
            icon: '🔑',
            steps: [
                {
                    id: 'step-6-1',
                    title: 'Required env vars — local (.env.local)',
                    description: 'These must be set locally for monitoring to work in dev.',
                    status: 'info',
                    substeps: [
                        'SLACK_WEBHOOK_URL — Slack incoming webhook for #payment-errors',
                        'SLACK_FUNNEL_WEBHOOK_URL — Slack incoming webhook for #funnel-errors',
                        'SENTRY_WEBHOOK_SECRET — HMAC secret from Sentry Internal Integration',
                        'SENTRY_SKIP_SIG_VERIFY=true — Bypass signature check in local dev',
                        'NEXT_PUBLIC_SENTRY_FORCE_DEV=true — Enable Sentry in local dev',
                    ],
                    tags: ['env', 'secrets'],
                },
                {
                    id: 'step-6-2',
                    title: 'Required env vars — production (Vercel)',
                    description: 'Add all of these to Vercel → Settings → Environment Variables.',
                    status: 'warning',
                    substeps: [
                        'SLACK_FUNNEL_WEBHOOK_URL ← NEW — must add to Vercel separately',
                        'SLACK_WEBHOOK_URL — already set',
                        'SENTRY_WEBHOOK_SECRET — already set',
                        'NEXT_PUBLIC_SUPABASE_URL — already set',
                        'SUPABASE_SERVICE_ROLE_KEY — already set',
                        'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY — already set',
                        'STRIPE_SECRET_KEY — already set',
                        'NEXT_PUBLIC_N8N_INITIAL_WEBHOOK_URL — already set',
                    ],
                    tags: ['env', 'vercel', 'production'],
                },
            ],
        },
        {
            id: 's7',
            title: 'Testing the System',
            icon: '🧪',
            steps: [
                {
                    id: 'step-7-1',
                    title: 'Simulate all error types locally',
                    description: 'Use test-webhook.js to simulate all 10 error types without triggering real browser errors.',
                    status: 'done',
                    code: `# Make sure Next.js is running first:
npm run dev

# Then in a new terminal:
node test-webhook.js             # All 10 scenarios
node test-webhook.js quiz        # Just quiz error
node test-webhook.js payment     # Payment error
node test-webhook.js health      # Backend health check

# Expected output:
# ✅ HTTP 200 — routed to: funnel
# ✅ HTTP 200 — routed to: payment`,
                    tags: ['testing', 'local'],
                },
                {
                    id: 'step-7-2',
                    title: 'Full end-to-end Sentry test',
                    description: 'Trigger a real Sentry event from the browser.',
                    status: 'info',
                    substeps: [
                        'Set NEXT_PUBLIC_SENTRY_FORCE_DEV=true in .env.local',
                        'Open Chrome → navigate to /form',
                        'Open DevTools Network tab',
                        'Navigate to Step 12 (Email Capture)',
                        'Type a valid email and click Continue',
                        'Watch Network for POST to n8n.calorai.ai',
                        'If save fails → captureUserProfileSaveError() fires → Sentry event → Slack alert',
                    ],
                    tags: ['testing', 'e2e', 'sentry'],
                },
            ],
        },
    ],
};

// ─── TESTING SOP ─────────────────────────────────────────────────────────────
const testingSOP: SOP = {
    id: 'sop-testing',
    title: 'Testing SOP',
    slug: 'testing',
    description: 'A/B test creation, Playwright automation, and end-to-end funnel QA procedures.',
    version: '1.2.0',
    lastUpdated: '2026-03-17',
    status: 'active',
    category: 'Quality',
    owner: 'Srihari',
    checklist: [
        { id: 't1', label: 'Statsig experiment created with correct flag name (≤40 chars)', status: 'done', required: true },
        { id: 't2', label: 'Variant keys defined and confirmed in Statsig', status: 'done', required: true },
        { id: 't3', label: 'payment/page.tsx updated with new experiment name', status: 'done', required: true },
        { id: 't4', label: 'Playwright test covers all active A/B variants', status: 'warning', required: true },
        { id: 't5', label: 'GA4 event tracking verified for each test variant', status: 'done', required: false },
        { id: 't6', label: 'A/B test submitted via n8n webhook endpoint', status: 'done', required: true },
        { id: 't7', label: 'Clarity filters created for each variant session', status: 'warning', required: false },
        { id: 't8', label: 'Full quiz flow tested end-to-end on staging', status: 'warning', required: true },
    ],
    sections: [
        {
            id: 's1',
            title: 'A/B Test Creation',
            icon: '⚗️',
            steps: [
                {
                    id: 'test-1-1',
                    title: 'Naming conventions — avoid breaking Statsig',
                    description: 'Statsig enforces a 40-character limit on experiment names. Always verify before creating.',
                    status: 'critical',
                    substeps: [
                        'Max 40 characters for experiment name',
                        'Max 40 characters for variant/gate keys',
                        'Use snake_case only — no hyphens, spaces, or special chars',
                        'Format: ab_test_[feature]_[type] e.g., ab_test_full_length_payment',
                        'Variant keys should be short and descriptive: full_length_test, control',
                    ],
                    tags: ['statsig', 'naming', 'critical'],
                },
                {
                    id: 'test-1-2',
                    title: 'Submit A/B test via n8n webhook',
                    description: 'All A/B tests must be submitted through the n8n webhook, not directly in Statsig UI.',
                    status: 'info',
                    substeps: [
                        'Use /ab-test-creator workflow in the AI agent',
                        'Or POST directly to n8n AB Test Creation webhook',
                        'Required fields: experiment_name, variants (with weights), description, hypothesis',
                        'After creation: verify in Statsig → Experiments → confirm name matches exactly',
                    ],
                    tags: ['statsig', 'n8n', 'ab-test'],
                },
                {
                    id: 'test-1-3',
                    title: 'Wiring A/B test in code',
                    description: 'After creating the experiment in Statsig, wire it into the codebase.',
                    status: 'info',
                    code: `// In payment/page.tsx or LoadingPlan.tsx:
const experiment = useExperiment('ab_test_full_length_payment');
const variant = experiment.get('variant', 'control');

// Conditional rendering:
if (variant === 'full_length_test') {
  // Render variant UI
} else {
  // Render control UI
}`,
                    tags: ['code', 'statsig', 'react'],
                },
            ],
        },
        {
            id: 's2',
            title: 'Playwright Automation',
            icon: '🎭',
            steps: [
                {
                    id: 'test-2-1',
                    title: 'Running automation tests',
                    description: 'Playwright tests cover the full funnel flow including payment.',
                    status: 'info',
                    code: `# Run all Playwright tests:
npx playwright test

# Run specific test file:
npx playwright test tests/funnel-flow.spec.ts

# Run with UI mode (recommended for debugging):
npx playwright test --ui

# Run headed (see browser):
npx playwright test --headed`,
                    tags: ['playwright', 'automation'],
                },
                {
                    id: 'test-2-2',
                    title: 'Payment plan selection — known gotcha',
                    description: 'When switching plans quickly, there is a debounce/disable state that must be handled.',
                    status: 'warning',
                    substeps: [
                        'The payment page disables plan switching for 500ms after selection',
                        'Always await for the plan card to be enabled before clicking',
                        'Use waitForSelector with state="enabled" to avoid race conditions',
                        'The full_length_test variant defaults to yearly — explicitly click monthly if needed',
                        'Verify the correct plan is reflected in the Stripe element before submitting',
                    ],
                    tags: ['playwright', 'payment', 'gotcha'],
                },
                {
                    id: 'test-2-3',
                    title: 'A/B variant testing in Playwright',
                    description: 'Force a specific A/B variant by overriding Statsig in the test.',
                    status: 'info',
                    code: `// In playwright test — override Statsig via localStorage:
await page.addInitScript(() => {
  localStorage.setItem('statsig_override', JSON.stringify({
    'ab_test_full_length_payment': { variant: 'full_length_test' }
  }));
});

await page.goto('/payment');
// Now page renders the full_length_test variant`,
                    tags: ['playwright', 'ab-test', 'statsig'],
                },
            ],
        },
        {
            id: 's3',
            title: 'Quiz Flow QA',
            icon: '📋',
            steps: [
                {
                    id: 'test-3-1',
                    title: 'Full quiz flow checklist',
                    description: 'Run through this checklist before any production deployment.',
                    status: 'info',
                    substeps: [
                        'Step 1: Gender selection → verify correct empathy images load per segment',
                        'Step 2-4: Age, goal, activity → verify conditional logic routes correctly',
                        'Step 5-8: Body metrics → verify male/female 30-49 empathy image bug is fixed',
                        'Step 9-11: Diet, allergies, health conditions',
                        'Step 12: Email capture → verify Supabase save + n8n webhook fires',
                        'LoadingPlan → verify progress animation and step checklist',
                        '/payment → verify pricing tiers render, Stripe Elements load',
                        '/success → verify phone input, WhatsApp handoff link',
                    ],
                    tags: ['qa', 'funnel', 'checklist'],
                },
                {
                    id: 'test-3-2',
                    title: 'Empathy image segment validation',
                    description: 'Empathy images are keyed by gender + age + goal. Validate the mapping table.',
                    status: 'warning',
                    substeps: [
                        'Female + Lose Weight: f_lw_18-29, f_lw_30-49, f_lw_50+',
                        'Male + Lose Weight: m_lw_18-29, m_lw_30-49, m_lw_50+',
                        'Female + Build Muscle: f_bm_18-29, f_bm_30-49, f_bm_50+',
                        'Male + Build Muscle: m_bm_18-29, m_bm_30-49, m_bm_50+',
                        'Maintain Weight: m_m_*, f_m_* variants',
                        'CRITICAL: Male 30-49 empathy image bug was previously a duplicate — verify fix is in production',
                    ],
                    tags: ['qa', 'images', 'empathy'],
                },
            ],
        },
        {
            id: 's4',
            title: 'GA4 Event Tracking',
            icon: '📊',
            steps: [
                {
                    id: 'test-4-1',
                    title: 'Verifying GA4 events fire correctly',
                    description: 'Use GA4 DebugView to confirm events across the funnel.',
                    status: 'info',
                    substeps: [
                        'Enable GA4 DebugView: Chrome extension "GA4 Debug" or ?debug_mode=1 URL param',
                        'Events to verify: page_view, quiz_step_complete, email_captured, payment_initiated, payment_success',
                        'A/B test events: ab_test_assigned (with experiment_name and variant params)',
                        'For RTL (Arabic) locale: verify events still fire with correct language param',
                    ],
                    tags: ['ga4', 'analytics', 'tracking'],
                },
            ],
        },
        {
            id: 's5',
            title: 'Microsoft Clarity QA',
            icon: '🔍',
            steps: [
                {
                    id: 'test-5-1',
                    title: 'Clarity setup verification',
                    description: 'Microsoft Clarity replaced Hotjar. Verify it is loading and recording correctly.',
                    status: 'done',
                    substeps: [
                        'Clarity loads only in production (NODE_ENV=production check)',
                        'User identification: clarity("identify", userId) fires on email capture',
                        'Funnel stage tag fires at each route: form, payment, success',
                        'Error tagging: clarity("set", "error", errorType) fires on any captured error',
                        'Payment failure tag fires on Stripe decline',
                        'Confirm heatmaps are visible in Clarity dashboard within 24h of deployment',
                    ],
                    tags: ['clarity', 'analytics'],
                },
                {
                    id: 'test-5-2',
                    title: 'Clarity filters to create',
                    description: 'Create these filters in Microsoft Clarity dashboard for team visibility.',
                    status: 'warning',
                    substeps: [
                        'Filter: Custom Tag = funnel_stage → form (shows all quiz sessions)',
                        'Filter: Custom Tag = funnel_stage → payment (shows payment page sessions)',
                        'Filter: Custom Tag = error → payment_failure (shows failed payments)',
                        'Filter: Custom Tag = error → funnel_crash (shows crash sessions)',
                        'Filter: A/B variant = full_length_test (shows experiment variant sessions)',
                    ],
                    tags: ['clarity', 'filters'],
                },
            ],
        },
    ],
};

// ─── DEPLOYMENT SOP ────────────────────────────────────────────────────────
const deploymentSOP: SOP = {
    id: 'sop-deployment',
    title: 'Deployment SOP',
    slug: 'deployment',
    description: 'Vercel deployment procedures, environment variable management, and rollback protocols.',
    version: '1.1.0',
    lastUpdated: '2026-03-18',
    status: 'active',
    category: 'Operations',
    owner: 'Srihari',
    checklist: [
        { id: 'd1', label: 'All tests pass: npm run build completes without errors', status: 'done', required: true },
        { id: 'd2', label: 'New env vars added to Vercel before deploy', status: 'warning', required: true },
        { id: 'd3', label: 'SLACK_FUNNEL_WEBHOOK_URL confirmed in Vercel prod env', status: 'warning', required: true },
        { id: 'd4', label: 'Git branch merged to main/master', status: 'done', required: true },
        { id: 'd5', label: 'Vercel deployment webhook triggered automatically', status: 'done', required: true },
        { id: 'd6', label: 'Post-deploy health check returns HTTP 200', status: 'done', required: true },
        { id: 'd7', label: 'Sentry release tagged for new version', status: 'pending', required: false },
        { id: 'd8', label: 'Slack #deployments channel notified', status: 'done', required: false },
    ],
    sections: [
        {
            id: 's1',
            title: 'Pre-Deployment Checklist',
            icon: '✅',
            steps: [
                {
                    id: 'dep-1-1',
                    title: 'Build verification — run locally first',
                    description: 'Always verify the build succeeds locally before pushing to main.',
                    status: 'done',
                    code: `# Verify build passes:
npm run build

# Run type checks:
npx tsc --noEmit

# Check for lint errors:
npm run lint

# Expected: zero errors, zero TypeScript warnings`,
                    tags: ['build', 'pre-deploy'],
                },
                {
                    id: 'dep-1-2',
                    title: 'Environment variable audit',
                    description: 'Verify all required env vars are present in Vercel before deploying.',
                    status: 'warning',
                    substeps: [
                        'Go to Vercel → Project → Settings → Environment Variables',
                        'Verify Production, Preview, and Development environments each have required vars',
                        'SLACK_FUNNEL_WEBHOOK_URL — add this if deploying monitoring changes',
                        'Any new NEXT_PUBLIC_ vars must be added before the build (they are baked in at build time)',
                        'Server-side vars (without NEXT_PUBLIC_) are loaded at runtime — safe to add anytime',
                    ],
                    tags: ['env', 'vercel', 'critical'],
                },
                {
                    id: 'dep-1-3',
                    title: 'A/B test safety check',
                    description: 'When deploying code changes that affect A/B tests, extra caution is needed.',
                    status: 'warning',
                    substeps: [
                        'Confirm experiment name in code matches Statsig exactly (case-sensitive)',
                        'Verify variant key names match: full_length_test, control (not control_group)',
                        'Do not rename running experiments — it breaks assignment continuity',
                        'If changing experiment logic, pause the experiment first in Statsig',
                        'After deployment, verify Statsig experiment is still running in dashboard',
                    ],
                    tags: ['ab-test', 'statsig', 'deploy'],
                },
            ],
        },
        {
            id: 's2',
            title: 'Deployment Workflow',
            icon: '🚀',
            steps: [
                {
                    id: 'dep-2-1',
                    title: 'Standard deployment flow (Vercel + Git)',
                    description: 'Vercel auto-deploys on push to main. Preview deployments on PRs.',
                    status: 'done',
                    substeps: [
                        '1. Create feature branch from main: git checkout -b feat/your-feature',
                        '2. Develop → commit with descriptive message',
                        '3. Push branch → Vercel creates Preview Deployment automatically',
                        '4. Test on Preview URL (format: calorai-funnel-git-feat-xxx.vercel.app)',
                        '5. Create PR → review + approve',
                        '6. Merge to main → Vercel deploys to Production automatically',
                        '7. Monitor: Vercel deployment logs + Slack for any errors within 5 min',
                    ],
                    tags: ['git', 'vercel', 'workflow'],
                },
                {
                    id: 'dep-2-2',
                    title: 'Post-deployment verification',
                    description: 'After every production deployment, verify these within 5 minutes.',
                    status: 'info',
                    substeps: [
                        'Hit health check: curl https://calorai.ai/api/monitoring/funnel-health',
                        'Verify response: {"status":"healthy"} with HTTP 200',
                        'Check Sentry: no new errors spiking in the last 10 minutes',
                        'Check Slack #funnel-errors and #payment-errors: no unexpected alerts',
                        'Visit calorai.ai/form → navigate through 2-3 quiz steps to verify rendering',
                        'Visit calorai.ai/payment → verify Stripe Elements load correctly',
                    ],
                    tags: ['post-deploy', 'verification'],
                },
                {
                    id: 'dep-2-3',
                    title: 'Vercel build configuration',
                    description: 'Key Vercel project settings for the CalorAI funnel.',
                    status: 'info',
                    substeps: [
                        'Framework: Next.js (auto-detected)',
                        'Build command: npm run build (or next build)',
                        'Output directory: .next',
                        'Node.js version: 20.x (LTS)',
                        'Root directory: / (monorepo not used)',
                        'Production branch: main',
                    ],
                    tags: ['vercel', 'config'],
                },
            ],
        },
        {
            id: 's3',
            title: 'Rollback Procedures',
            icon: '⏪',
            steps: [
                {
                    id: 'dep-3-1',
                    title: 'Instant rollback via Vercel UI',
                    description: 'Vercel keeps all previous deployments. Rollback takes under 30 seconds.',
                    status: 'done',
                    substeps: [
                        '1. Go to Vercel → Project → Deployments',
                        '2. Find the last successful deployment (green checkmark)',
                        '3. Click ⋯ menu → "Promote to Production"',
                        '4. Confirm — the old deployment becomes live immediately (no rebuild)',
                        '5. Verify health check returns healthy',
                    ],
                    tags: ['rollback', 'vercel', 'emergency'],
                },
                {
                    id: 'dep-3-2',
                    title: 'Git revert rollback (for code history)',
                    description: 'When a full git revert is needed in addition to the Vercel rollback.',
                    status: 'info',
                    code: `# Revert the last commit:
git revert HEAD --no-edit
git push origin main

# Revert a specific commit:
git revert <commit-hash> --no-edit
git push origin main

# Revert multiple commits:
git revert HEAD~3..HEAD --no-edit
git push origin main`,
                    tags: ['git', 'rollback'],
                },
                {
                    id: 'dep-3-3',
                    title: 'When to trigger emergency rollback',
                    description: 'Criteria for initiating an emergency rollback.',
                    status: 'critical',
                    substeps: [
                        '• Payment page shows error to users (Stripe Elements not loading)',
                        '• 5+ payment_error alerts in Slack within 10 minutes of deployment',
                        '• Health check returns HTTP 503 (degraded or down)',
                        '• Quiz does not load or crashes on first step',
                        '• Blank white screen visible (FunnelErrorBoundary not loading fallback)',
                        'When in doubt: rollback first, investigate second. Revenue > debugging time.',
                    ],
                    tags: ['emergency', 'critical', 'rollback'],
                },
            ],
        },
        {
            id: 's4',
            title: 'Supabase Migrations',
            icon: '🗃',
            steps: [
                {
                    id: 'dep-4-1',
                    title: 'Database schema changes',
                    description: 'Any Supabase schema changes require coordination with the backend.',
                    status: 'info',
                    substeps: [
                        'Never make schema changes directly in Supabase — always use migrations',
                        'Test migration on Supabase staging project first',
                        'Coordinate with n8n workflows: schema changes may break existing webhook payloads',
                        'After migration: test end-to-end user profile save flow',
                        'Verify health check endpoint still returns healthy after schema change',
                    ],
                    tags: ['supabase', 'database', 'migrations'],
                },
            ],
        },
        {
            id: 's5',
            title: 'Stripe Configuration',
            icon: '💳',
            steps: [
                {
                    id: 'dep-5-1',
                    title: 'Stripe product and price ID management',
                    description: 'Price IDs are hardcoded in the payment page. Changes require a deploy.',
                    status: 'warning',
                    substeps: [
                        'Monthly plan price ID: referenced in payment/page.tsx',
                        'Yearly plan price ID: referenced in payment/page.tsx',
                        'When updating pricing: update Stripe first, get new price ID, then update code + deploy',
                        'Never delete old Stripe prices — archive them (existing subscriptions reference them)',
                        'After price change: verify both monthly and yearly plan selection in Playwright test',
                    ],
                    tags: ['stripe', 'pricing', 'deploy'],
                },
                {
                    id: 'dep-5-2',
                    title: 'Stripe webhook endpoint',
                    description: 'Stripe sends subscription events to the funnel. Keep this configured correctly.',
                    status: 'info',
                    substeps: [
                        'Webhook URL: https://calorai.ai/api/stripe-webhook (or similar)',
                        'Events: customer.subscription.created, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed',
                        'Verify webhook signing secret matches STRIPE_WEBHOOK_SECRET in Vercel env',
                        'After any Vercel domain change: update webhook URL in Stripe dashboard',
                    ],
                    tags: ['stripe', 'webhook'],
                },
            ],
        },
    ],
};

// ─── MEMBER STORE ────────────────────────────────────────────────────────────
export const DEFAULT_MEMBERS: Member[] = [
    {
        id: 'member-1',
        name: 'Srihari',
        email: 'srihari@calorai.ai',
        role: 'owner',
        addedAt: '2026-01-01',
        lastSeen: '2026-03-20',
        initials: 'SR',
        color: '#4BD883',
    },
];

// ─── ACTIVITY LOG ────────────────────────────────────────────────────────────
export const DEFAULT_ACTIVITIES: Activity[] = [
    {
        id: 'act-1',
        memberId: 'member-1',
        memberName: 'Srihari',
        action: 'Updated Monitoring SOP — added Layer 4 error boundary details',
        sopSlug: 'monitoring',
        timestamp: '2026-03-20T18:00:00',
    },
    {
        id: 'act-2',
        memberId: 'member-1',
        memberName: 'Srihari',
        action: 'Marked health check uptime monitoring as In Progress',
        sopSlug: 'monitoring',
        timestamp: '2026-03-20T15:30:00',
    },
    {
        id: 'act-3',
        memberId: 'member-1',
        memberName: 'Srihari',
        action: 'Completed Playwright A/B test variant coverage',
        sopSlug: 'testing',
        timestamp: '2026-03-17T12:00:00',
    },
];

// ─── EXPORT ──────────────────────────────────────────────────────────────────
export const SOPS: SOP[] = [monitoringSOP, testingSOP, deploymentSOP];
