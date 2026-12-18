import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, PackageOpen, Filter } from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import { uid } from '../utils/storage';

const configs = {
    vendors: {
        title: 'Vendor management', sub: 'Manage your selling partners and their store details.', singular: 'Vendor',
        fields: [['name', 'Vendor name', 'text'], ['email', 'Email address', 'email'], ['phone', 'Phone number', 'text'], ['status', 'Status', 'select', ['Active', 'Pending', 'Inactive']]],
        cols: [['name', 'VENDOR'], ['email', 'EMAIL'], ['phone', 'PHONE'], ['status', 'STATUS']]
    },
    buyers: {
        title: 'Buyer management', sub: 'View and manage your customer relationships.', singular: 'Buyer',
        fields: [['name', 'Full name', 'text'], ['email', 'Email address', 'email'], ['phone', 'Phone number', 'text'], ['status', 'Status', 'select', ['Active', 'Inactive']]],
        cols: [['name', 'BUYER'], ['email', 'EMAIL'], ['phone', 'PHONE'], ['joined', 'JOINED'], ['status', 'STATUS']]
    },
    products: {
        title: 'Product management', sub: 'Keep your catalog organized and up to date.', singular: 'Product',
        fields: [['name', 'Product name', 'text'], ['sku', 'SKU', 'text'], ['category', 'Category', 'select', ['Electronics', 'Fashion', 'Home', 'Accessories']], ['price', 'Price ($)', 'number'], ['stock', 'Stock quantity', 'number'], ['status', 'Status', 'select', ['Published', 'Draft', 'Archived']]],
        cols: [['name', 'PRODUCT'], ['sku', 'SKU'], ['category', 'CATEGORY'], ['price', 'PRICE'], ['stock', 'STOCK'], ['status', 'STATUS']]
    },
    shipping: {
        title: 'Shipping methods', sub: 'Configure delivery options, carriers and shipping charges.', singular: 'Shipping method',
        fields: [['name', 'Method name', 'text'], ['carrier', 'Carrier', 'text'], ['charge', 'Shipping charge ($)', 'number'], ['eta', 'Estimated delivery', 'text'], ['status', 'Status', 'select', ['Active', 'Inactive']]],
        cols: [['name', 'METHOD'], ['carrier', 'CARRIER'], ['charge', 'CHARGE'], ['eta', 'DELIVERY'], ['status', 'STATUS']]
    },
    categories: {
        title: 'Categories', sub: 'Organize products into clear shopping categories.', singular: 'Category',
        fields: [['name', 'Category name', 'text'], ['description', 'Description', 'text'], ['status', 'Status', 'select', ['Active', 'Inactive']]],
        cols: [['name', 'CATEGORY'], ['description', 'DESCRIPTION'], ['status', 'STATUS']]
    }
};

const money = number => `$${Number(number || 0).toFixed(2)}`;

export default function CrudPage({ type }) {
    const config = configs[type];
    const { db, update } = useApp();
    const location = useLocation();
    const rows = db[type] || [];
    const [query, setQuery] = useState(location.state?.search || '');
    const [modal, setModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({});
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState('All');

    useEffect(() => {
        setQuery(location.state?.search || '');
        setPage(1);
    }, [location.key, location.state]);

    const filtered = useMemo(() => rows.filter(row =>
        Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase()) &&
        (filter === 'All' || row.status === filter)
    ), [rows, query, filter]);
    const perPage = 6;
    const shown = filtered.slice((page - 1) * perPage, page * perPage);

    const open = (row = null) => {
        setEditing(row);
        setForm(row ? { ...row } : { status: config.fields.find(field => field[0] === 'status')?.[3]?.[0] || '' });
        setModal(true);
    };
    const save = event => {
        event.preventDefault();
        const normalized = { ...form };
        config.fields.forEach(field => {
            if (field[2] === 'number') normalized[field[0]] = Number(normalized[field[0]] || 0);
        });
        if (editing) {
            update(type, rows.map(row => row.id === editing.id ? normalized : row));
        } else {
            update(type, [{ ...normalized, id: uid(), ...(['buyers', 'vendors'].includes(type) ? { joined: new Date().toISOString().slice(0, 10) } : {}) }, ...rows]);
        }
        setModal(false);
    };
    const remove = id => {
        if (window.confirm(`Delete this ${config.singular.toLowerCase()}?`)) {
            update(type, rows.filter(row => row.id !== id));
        }
    };

    return <>
        <div className="page-heading">
            <div><span className="eyebrow">MANAGEMENT</span><h1>{config.title}</h1><p>{config.sub}</p></div>
            <button className="btn btn-primary" type="button" onClick={() => open()}><Plus size={17} /> Add {config.singular}</button>
        </div>
        <section className="panel data-panel">
            <div className="data-toolbar">
                <div className="search-box">
                    <Search size={17} />
                    <input aria-label={`Search ${config.title}`} value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} placeholder={`Search ${config.title.toLowerCase()}...`} />
                </div>
                <div className="toolbar-right">
                    <span className="result-count">{filtered.length} records</span>
                    <select aria-label="Filter records by status" value={filter} onChange={event => { setFilter(event.target.value); setPage(1); }}>
                        <option>All</option><option>Active</option><option>Inactive</option>
                        {type === 'vendors' && <option>Pending</option>}
                        {type === 'products' && <><option>Published</option><option>Draft</option><option>Archived</option></>}
                    </select>
                    <span className="btn btn-secondary btn-small filter-label"><Filter size={15} /> Filter</span>
                </div>
            </div>
            <div className="table-scroll">
                <table>
                    <thead><tr>{config.cols.map(column => <th key={column[0]}>{column[1]}</th>)}<th className="actions-col">ACTIONS</th></tr></thead>
                    <tbody>{shown.map((row, index) => <tr key={row.id}>
                        {config.cols.map(column => <td key={column[0]}>
                            {column[0] === 'name' ? <div className="entity-cell"><div className={`entity-avatar entity-${index % 4}`}>{String(row[column[0]] || '?').slice(0, 1).toUpperCase()}</div><b>{row[column[0]]}</b></div>
                                : column[0] === 'price' || column[0] === 'charge' ? <b>{money(row[column[0]])}</b>
                                    : column[0] === 'status' ? <span className={`status ${String(row.status).toLowerCase()}`}>{row.status}</span>
                                        : column[0] === 'stock' ? <span className={Number(row.stock) < 15 ? 'low-stock' : ''}>{row.stock} units</span>
                                            : row[column[0]]}
                        </td>)}
                        <td><div className="row-actions">
                            <button className="icon-btn" type="button" title="Edit" aria-label={`Edit ${config.singular}`} onClick={() => open(row)}><Pencil size={15} /></button>
                            <button className="icon-btn danger-hover" type="button" title="Delete" aria-label={`Delete ${config.singular}`} onClick={() => remove(row.id)}><Trash2 size={15} /></button>
                        </div></td>
                    </tr>)}</tbody>
                </table>
                {shown.length === 0 && <div className="empty-state"><PackageOpen size={30} /><b>No records found</b><span>Try a different search or add a new record.</span></div>}
            </div>
            <div className="table-footer">
                <span>Showing {filtered.length ? (page - 1) * perPage + 1 : 0}–{Math.min(page * perPage, filtered.length)} of {filtered.length}</span>
                <div className="pagination">
                    <button type="button" disabled={page === 1} onClick={() => setPage(current => current - 1)}>Previous</button>
                    <span>{page}</span>
                    <button type="button" disabled={page * perPage >= filtered.length} onClick={() => setPage(current => current + 1)}>Next</button>
                </div>
            </div>
        </section>
        {modal && <Modal title={`${editing ? 'Edit' : 'Add'} ${config.singular}`} onClose={() => setModal(false)}>
            <form className="entity-form" onSubmit={save}>
                <div className="form-grid">{config.fields.map(field => <label key={field[0]}>{field[1]}
                    {field[2] === 'select'
                        ? <select required value={form[field[0]] || ''} onChange={event => setForm(current => ({ ...current, [field[0]]: event.target.value }))}>{field[3].map(value => <option key={value}>{value}</option>)}</select>
                        : <input required type={field[2]} min={field[2] === 'number' ? 0 : undefined} step={field[2] === 'number' ? '0.01' : undefined} value={form[field[0]] ?? ''} onChange={event => setForm(current => ({ ...current, [field[0]]: event.target.value }))} placeholder={`Enter ${field[1].toLowerCase()}`} />}
                </label>)}</div>
                <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary">{editing ? 'Save changes' : `Create ${config.singular}`}</button></div>
            </form>
        </Modal>}
    </>;
}
