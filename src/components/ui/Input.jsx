import React, { forwardRef } from 'react';
import './Input.css';

const Input = forwardRef(({ label, error, type = 'text', id, className = '', ...props }, ref) => {
    return (
        <div className="form-group">
            {label && <label htmlFor={id} className="form-label">{label}</label>}
            <input
                ref={ref}
                type={type}
                id={id}
                className={`form-input ${className}`}
                {...props}
            />
            {error && <p className="form-error">{error}</p>}
        </div>
    );
});

export default Input;
