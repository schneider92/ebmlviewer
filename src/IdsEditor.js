import React, { useState, useEffect } from 'react';

const IdsEditor = ({ idnames, setIdNames, tab }) => {
    const [val, setval] = useState("");
    useEffect(() => {
        setval(JSON.stringify(idnames, null, 2));
    }, [idnames]);

    if (tab.id !== "ids") return null;

    return <div>
        <textarea value={val} onChange={e => setval(e.target.value)} rows={20} cols={50}></textarea>
        <br />
        <button onClick={() => {
            try {
                const parsed = JSON.parse(val);
                setIdNames(parsed);
            } catch (e) {
                alert("Invalid JSON");
            }
        }}>Save</button>
    </div>;
};

export default IdsEditor;
