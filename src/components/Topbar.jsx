import { Bell, Search, Menu, LogOut, Moon, Sun, CheckCheck } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { orders, reviews, transactions } from '../data/seed';

const routes = [
    ['Dashboard', '/'], ['Products', '/products'], ['Categories', '/categories'], ['Vendors', '/vendors'],
    ['Buyers', '/buyers'], ['Shipping', '/shipping'], ['Orders', '/orders'], ['Cart & Wishlist', '/cart'],
    ['Checkout', '/checkout'], ['Payments', '/payments'], ['Reviews', '/reviews'], ['Settings', '/settings']
];

export default function Topbar({ onMenu, menuOpen, user }) {
    const { logout, theme, setTheme, db } = useApp();
    const nav = useNavigate();
    const location = useLocation();
    const searchRef = useRef(null);
    const searchWrapRef = useRef(null);
    const [search, setSearch] = useState('');
    const [activeResult, setActiveResult] = useState(0);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [unread, setUnread] = useState(3);

    const searchResults = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return [];

        const pageResults = routes
            .filter(([label, path]) => label.toLowerCase().includes(query) || path.toLowerCase().includes(query))
            .map(([label, path]) => ({ title: label, detail: 'Open page', type: 'Page', path }));
        const collections = [
            ['Product', '/products', db.products],
            ['Category', '/categories', db.categories],
            ['Vendor', '/vendors', db.vendors],
            ['Buyer', '/buyers', db.buyers],
            ['Shipping', '/shipping', db.shipping],
            ['Order', '/orders', orders],
            ['Payment', '/payments', transactions],
            ['Review', '/reviews', reviews]
        ];
        const recordResults = collections.flatMap(([type, path, rows]) =>
            (rows || []).filter(row => Object.values(row).some(value => String(value).toLowerCase().includes(query)))
                .map(row => {
                    const title = row.name || row.id || row.product || row.order || type;
                    const detail = Object.entries(row)
                        .filter(([key, value]) => key !== 'id' && value != null && String(value) !== String(title))
                        .slice(0, 3)
                        .map(([, value]) => String(value))
                        .join(' · ');
                    return { title, detail, type, path, isRecord: true };
                })
        );
        return [...pageResults, ...recordResults].slice(0, 8);
    }, [db, search]);

    useEffect(() => {
        const onKey = event => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                searchRef.current?.focus();
            }
        };
        const onPointerDown = event => {
            if (!searchWrapRef.current?.contains(event.target)) setSearch('');
        };
        window.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointerDown);
        return () => {
            window.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onPointerDown);
        };
    }, []);

    useEffect(() => {
        setSearch('');
    }, [location.pathname]);

    useEffect(() => {
        setActiveResult(0);
    }, [search]);

    const signOut = () => { logout(); nav('/login', { replace: true }); };
    const selectResult = result => {
        if (!result) return;
        const query = search.trim();
        nav(result.path, { state: result.isRecord ? { search: query } : null });
        setSearch('');
        searchRef.current?.blur();
    };
    const onSearchKeyDown = event => {
        if (event.key === 'ArrowDown' && searchResults.length) {
            event.preventDefault();
            setActiveResult(index => (index + 1) % searchResults.length);
        } else if (event.key === 'ArrowUp' && searchResults.length) {
            event.preventDefault();
            setActiveResult(index => (index - 1 + searchResults.length) % searchResults.length);
        } else if (event.key === 'Escape') {
            setSearch('');
            searchRef.current?.blur();
        } else if (event.key === 'Enter' && searchResults.length) {
            event.preventDefault();
            selectResult(searchResults[activeResult]);
        }
    };
    const pageName = routes.find(([, to]) => to === location.pathname)?.[0] || 'Overview';

    return <header className="topbar">
        <button className="icon-btn mobile-menu" type="button" onClick={onMenu} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen}><Menu size={20} /></button>
        <div className="crumb">Workspace <span>/</span> <b>{pageName}</b></div>
        <div className="top-actions">
            <div className="global-search-wrap" ref={searchWrapRef}>
                <form className="search-global" role="search" onSubmit={event => { event.preventDefault(); selectResult(searchResults[activeResult]); }} onClick={() => searchRef.current?.focus()}>
                    <Search size={16} aria-hidden="true" />
                    <input
                        ref={searchRef}
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                        onKeyDown={onSearchKeyDown}
                        aria-label="Search pages and records"
                        aria-autocomplete="list"
                        aria-controls="global-search-results"
                        aria-expanded={Boolean(search.trim())}
                        placeholder="Search pages and records..."
                    />
                    <kbd>⌘ K</kbd>
                </form>
                {search.trim() && <div className="global-search-results" id="global-search-results" role="listbox" aria-label="Search results">
                    {searchResults.length ? searchResults.map((result, index) =>
                        <button
                            type="button"
                            className={`global-search-result ${activeResult === index ? 'active' : ''}`}
                            role="option"
                            aria-selected={activeResult === index}
                            key={`${result.type}-${result.path}-${result.title}`}
                            onMouseEnter={() => setActiveResult(index)}
                            onClick={() => selectResult(result)}
                        >
                            <span className="global-search-icon"><Search size={15} /></span>
                            <span className="global-search-copy"><b>{result.title}</b><small>{result.type}{result.detail ? ` · ${result.detail}` : ''}</small></span>
                        </button>
                    ) : <div className="global-search-empty">No pages or records match “{search.trim()}”.</div>}
                    <div className="global-search-hint"><kbd>↑</kbd><kbd>↓</kbd> to navigate <kbd>Enter</kbd> to open <kbd>Esc</kbd> to close</div>
                </div>}
            </div>
            <button className="icon-btn theme-toggle" type="button" title="Toggle theme" aria-label="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <div className="notification-wrap">
                <button className="icon-btn notification" type="button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(value => !value)}>
                    <Bell size={18} />{unread > 0 && <i><span>{unread}</span></i>}
                </button>
                {notificationsOpen && <div className="notification-panel" role="dialog" aria-label="Notifications">
                    <div className="notification-head"><b>Notifications</b><button type="button" onClick={() => setUnread(0)}><CheckCheck size={14} /> Mark read</button></div>
                    <button className="notification-item" type="button" onClick={() => setUnread(value => Math.max(0, value - 1))}><span className="notification-dot" /> <div><b>New order received</b><small>Order #SO-48291 · 12m</small></div></button>
                    <button className="notification-item" type="button" onClick={() => setUnread(value => Math.max(0, value - 1))}><span className="notification-dot purple" /> <div><b>Inventory updated</b><small>Wireless Headphones · 1h</small></div></button>
                </div>}
            </div>
            <div className="top-user"><div className="avatar">{(user?.name || 'AA').slice(0, 2).toUpperCase()}</div><div><b>{user?.name || 'AFNAN AHMED'}</b><small>Workspace admin</small></div><button className="icon-btn top-logout" type="button" title="Sign out" aria-label="Sign out" onClick={signOut}><LogOut size={16} /></button></div>
        </div>
    </header>;
}
