import React, { useState, useEffect } from 'react';

const CHUNK_SIZE = 512;

function tohex(val, digits) {
    return val.toString(16).toUpperCase().padStart(digits, '0');
}

function join(arr) {
    return arr.join("");
}

const HexChunk = ({ file, offset, length, tab }) => {
    console.log("HexChunk, offset=" + offset + ", length=" + length)
    // load chunk data
    const [chunkData, setChunkData] = useState([]);
    useEffect(() => {
        const blob = file.slice(offset, offset + length);
        blob.arrayBuffer()
        .then(arrayBuffer => {
            const data = new Uint8Array(arrayBuffer);
            const res = [];
            for (let i = 0; i < data.length; i += 16) {
                const linelen = Math.min(16, data.length - i);
                const line = [];
                for (let j = 0; j < linelen; j++) {
                    const bufoffset = i + j;
                    const fileoffset = offset + bufoffset;
                    const cl = ((fileoffset >= tab.blue_st) && (fileoffset < tab.blue_end)) ? "hex-hl-blue"
                        : ((fileoffset >= tab.yellow_st) && (fileoffset < tab.yellow_end)) ? "hex-hl-yellow"
                        : "";
                    line.push(<span key={j} className={cl}>&nbsp;{tohex(data[bufoffset], 2)}</span>)
                }
                res.push([
                    tohex(offset + i, 8),
                    line
                ]);
            }
            setChunkData(res);
        });
    }, [file, offset, length])

    return chunkData.map(([addr, line], index) => <div key={index} className="hex-line">
        <span className="hex-dark">
            {addr}&nbsp;
        </span>
        <span>
            {line}
        </span>
    </div>);
}

const HexViewer = ({ file, tab }) => {
    const [chunks, setChunks] = useState([0]);
    const gotooffsetimpl = offset => {
        setChunks([Math.floor(offset / CHUNK_SIZE) * CHUNK_SIZE]);
    }
    useEffect(() => {
        gotooffsetimpl(tab.blue_st)
    }, [tab])
    if (!file || tab.id !== "hex") return null;

    const gotooffset = () => {
        const stroffset = prompt("Enter offset (dec or hex with 0x prefix):");
        if (!stroffset) return;
        const offset = stroffset.startsWith("0x") ? parseInt(stroffset, 16) : parseInt(stroffset, 10);
        if (isNaN(offset) || offset < 0 || offset >= filesize) {
            alert("Invalid offset");
            return;
        }
        gotooffsetimpl(offset)
    }
    const prevchunk = () => {
        const chunk0 = chunks[0];
        if (chunk0 > 0) {
            setChunks([chunk0 - CHUNK_SIZE, ...chunks]);
        }
    }
    const nextchunk = () => {
        const lastChunk = chunks[chunks.length - 1];
        if (lastChunk + CHUNK_SIZE < filesize) {
            setChunks([...chunks, lastChunk + CHUNK_SIZE]);
        }
    }
    const filesize = file.size;
    return <div>
        <div>
            <button onClick={gotooffset}>Go to</button>
            {(chunks && chunks[0] !== 0) && <button onClick={prevchunk}>Previous chunk</button>}
        </div>
        <div className="hex-line">
            <span className="hex-dark">
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F
            </span>
        </div>
        {chunks.map(offset => {
            const length = Math.min(CHUNK_SIZE, filesize - offset);
            return <HexChunk key={offset} file={file} offset={offset} length={length} tab={tab} />;
        })}
        {(chunks && chunks[chunks.length-1] + CHUNK_SIZE < filesize) && <button onClick={nextchunk}>Next chunk</button>}
    </div>
};

export default HexViewer;
