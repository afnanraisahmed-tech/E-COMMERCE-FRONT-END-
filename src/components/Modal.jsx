import { X } from 'lucide-react';
export default function Modal({ title, children, onClose }) { return <div className="modal-overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="modal"><div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose}><X size={18} /></button></div>{children}</section></div> }
