/**
 * Quby Demo State Initializer
 * Run on every page load to seed a "warm" integrated demo state when not yet initialized.
 */
(function () {
    'use strict';

    var DEMO_INIT_KEY = 'quby_demo_initialized';
    var CONNECTED_SERVICES_KEY = 'quby_connected_services';
    var INTEGRATION_META_KEY = 'quby_integration_meta';
    var CONNECTORS_STATE_KEY = 'quby_connectors_state';

    window.initDemoState = function () {
        if (localStorage.getItem(DEMO_INIT_KEY)) return;

        localStorage.setItem(CONNECTED_SERVICES_KEY, JSON.stringify(['github', 'jira', 'slack', 'jenkins']));
        localStorage.setItem(INTEGRATION_META_KEY, JSON.stringify({
            github: { repo: 'org/main-app', branch: 'prod', last_sync: '2 mins ago' },
            jira: { project: 'QUB', lead: 'NJ', active_sprint: 'Sprint 42' },
            slack: { channel: '#qa-alerts' }
        }));

        var connectorState = {};
        ['github', 'jira', 'slack', 'jenkins'].forEach(function (id) {
            connectorState[id] = 'Connected';
        });
        localStorage.setItem(CONNECTORS_STATE_KEY, JSON.stringify(connectorState));
        localStorage.setItem(DEMO_INIT_KEY, 'true');
    };

    /** Call on load so demo state is ready before any UI reads it */
    window.initDemoState();

    /** Show a subtle "Demo Mode Active" badge and optional one-time toast */
    window.showDemoModeBadge = function () {
        if (localStorage.getItem(DEMO_INIT_KEY) !== 'true') return;

        var style = document.createElement('style');
        style.textContent = [
            '.quby-demo-badge { position: fixed; bottom: 12px; right: 12px; z-index: 9999; padding: 6px 12px; border-radius: 8px; font-size: 11px; font-weight: 600; color: #6B7280; background: rgba(255,255,255,0.95); border: 1px solid #E5E7EB; box-shadow: 0 2px 8px rgba(0,0,0,0.06); font-family: Inter, -apple-system, sans-serif; letter-spacing: 0.02em; }',
            'body.dark-mode .quby-demo-badge { background: rgba(30,41,59,0.95); border-color: #475569; color: #94A3B8; }',
            '.quby-demo-toast { position: fixed; bottom: 48px; right: 12px; z-index: 10000; padding: 10px 16px; border-radius: 10px; font-size: 12px; font-weight: 500; color: #fff; background: #4F46E5; box-shadow: 0 4px 12px rgba(79,70,230,0.4); font-family: Inter, -apple-system, sans-serif; animation: quby-demo-toast-in 0.3s ease; }',
            '@keyframes quby-demo-toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }'
        ].join('\n');
        document.head.appendChild(style);

        var badge = document.createElement('div');
        badge.className = 'quby-demo-badge';
        badge.setAttribute('aria-label', 'Demo mode active');
        badge.textContent = 'Demo Mode Active';
        document.body.appendChild(badge);

        var toastShown = sessionStorage.getItem('quby_demo_toast_shown');
        if (!toastShown) {
            var toast = document.createElement('div');
            toast.className = 'quby-demo-toast';
            toast.setAttribute('role', 'status');
            toast.textContent = 'Demo Mode Active — pre-seeded integrations';
            document.body.appendChild(toast);
            sessionStorage.setItem('quby_demo_toast_shown', '1');
            setTimeout(function () { toast.remove(); }, 3500);
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', window.showDemoModeBadge);
    } else {
        window.showDemoModeBadge();
    }
})();
