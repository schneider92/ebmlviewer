import React, { useEffect, useMemo, useState } from 'react';
import { HexIcon, OpenIcon } from './Icons';

// returns promise of Uint8Array
function readBytes(file, start, length) {
    const blob = file.slice(start, start + length);
    return blob.arrayBuffer()
    .then(arrayBuffer => new Uint8Array(arrayBuffer));
}

function _readVint(file, start, rmmask) {
    return readBytes(file, start, 1)
    .then(firstbytes => {
        const mask = 0x80;
        let length = 1;
        while (length <= 8 && (firstbytes[0] & (mask >> (length - 1))) === 0) {
            length++;
        }
        if (length > 8) throw new Error("Invalid VINT at pos " + start);

        return readBytes(file, start, length)
        .then(bytes => {
            let value = bytes[0]
            if (rmmask)
                value &= (mask >> (length - 1) ^ 0xFF);
            for (let i = 1; i < length; i++) {
                value = (value << 8) | bytes[i];
            }
            return [value, length];
        });
    });
}

// returns promise of [value, length]
function readElementId(file, start) {
    return _readVint(file, start, false)
}
// returns promise of [value, length]
function readElementSize(file, start) {
    return _readVint(file, start, true)
}

function readElement(file, start) {
    // function returns a promise to this object
    const ret = {
        id: 0, // element id
        dstart: 0, // element data start position
        dlen: 0, // element data length
        estart: start, // element start position
        eend: 0, // element end position
    }

    // first read element id
    return readElementId(file, start)
    .then(([id, idLength]) => {
        ret.id = id;
        const offset = start + idLength;
        ret.dstart = offset;
        // read element data length
        return readElementSize(file, offset)
    })
    .then(([dlen, dlenLength]) => {
        ret.dstart += dlenLength;
        ret.dlen = dlen;
        ret.eend = ret.dstart + dlen;
        return ret;
    });
}

function readElements(file, start, length) {
    const elements = [];
    let offset = start;
    const end = start + length;

    function readNext() {
        if (offset >= end) {
            return Promise.resolve(elements);
        }
        return readElement(file, offset)
        .then(element => {
            elements.push(element);
            offset = element.eend;
            return readNext();
        });
    }

    return readNext();
}

// return promise to an array of root elements, see readElement
function parseRoots(file) {
    // read magic number
    return readBytes(file, 0, 4)
    .then(magic => {
        if (magic[0] !== 0x1A || magic[1] !== 0x45 || magic[2] !== 0xDF || magic[3] !== 0xA3) {
            return [[], "Invalid EBML magic number"];
        }

        // read all elements
        return readElements(file, 0, file.size);
    });
}

function resolveid(id, idnames) {
    const strid = "0x" + id.toString(16).toUpperCase();
    return idnames[strid] || strid
}

const EbmlElement = ({ element, file, showHex, idnames }) => {
    const [children, setChildren] = useState([]);
    const [open, setOpen] = useState(false);
    function openCloseClick() {
        setOpen(!open)

        if (children.length === 0) {
            readElements(file, element.dstart, element.dlen)
            .then(setChildren)
            .catch(alert);
        }
    }
    const name = resolveid(element.id, idnames)
    return <React.Fragment>
        <div className="ebml-element">
            <OpenIcon open={open} onClick={openCloseClick} />
            <HexIcon onClick={() => showHex(element.estart, element.dstart, element.dstart, element.dstart + element.dlen)} />
            {name} (data start: {element.dstart}, data length: {element.dlen})
            {open && children.map((child, index) => <EbmlElement key={index} element={child} file={file} showHex={showHex} idnames={idnames} />)}
        </div>
    </React.Fragment>
};

const EbmlStructure = ({ file, tab, showHex, idnames }) => {
    const [roots, setRoots] = useState([]);
    useEffect(() => {
        if (!file) {
            return;
        }
        parseRoots(file)
        .then(setRoots);
    }, [file])

    if (!file) return null;
    return <div style={{display: tab.id === "struct" ? "block" : "none"}}>
        {roots.map((root, index) => <EbmlElement key={index} element={root} file={file} showHex={showHex} idnames={idnames} />)}
    </div>;
};

export default EbmlStructure;
