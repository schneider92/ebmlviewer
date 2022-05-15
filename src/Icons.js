import React from 'react';

export const OpenIcon = ({ open, onClick }) => {
    return (
        <span className="icon" onClick={onClick}>{open ? "▼" : "▶"}</span>
    );
}
export const HexIcon = ({ onClick }) => {
    return (
        <span className="icon" onClick={onClick}>FF</span>
    );
}
