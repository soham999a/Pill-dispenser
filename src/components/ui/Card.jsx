import React from 'react';
import './Card.css';

export default function Card({ children, className = '', hover = false, ...props }) {
    return (
        <div className={`card ${hover ? 'card-hover' : ''} ${className}`} {...props}>
            {children}
        </div>
    );
}

export function CardHeader({ title, action }) {
    return (
        <div className="card-header">
            {title && <h3 className="card-title">{title}</h3>}
            {action && <div>{action}</div>}
        </div>
    );
}
